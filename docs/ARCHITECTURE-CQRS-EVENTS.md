# Arquitetura Almoxarifado — CQRS, Event-Driven, Dados e C4

## 5. CQRS (Command Query Responsibility Segregation)

Separação explícita entre **escrita** (comandos que alteram estado) e **leitura** (consultas que retornam dados sem alterar estado).

### 5.1 Modelo de Escrita vs Modelo de Leitura

| Aspecto | Write Model | Read Model |
|---------|-------------|------------|
| **Objetivo** | Garantir invariantes e consistência transacional | Atender consultas e relatórios com performance |
| **Estrutura** | Agregados normalizados, eventos | Projeções desnormalizadas, vistas materializadas |
| **Atualização** | Síncrona na transação do comando | Assíncrona via eventos (eventual consistency) |
| **Escalabilidade** | Escala por throughput de comandos | Escala por réplicas e índices específicos |

### 5.2 Comandos (Write Side)

| Comando | Agregado | Efeito |
|---------|----------|--------|
| **CreateProduct** | Product (Catalog) | Cria produto, publica `ProductCreated` |
| **UpdateProduct** | Product | Atualiza dados e regras de estoque |
| **AddStock** | InventoryItem | Aumenta quantidade, registra movimento, publica `StockAdded` |
| **RemoveStock** | InventoryItem | Reduz quantidade (se saldo ≥ qty), publica `StockRemoved` |
| **TransferStock** | InventoryItem (origem + destino) | Reduz em origem, aumenta em destino, publica `StockTransferred` |
| **AdjustInventory** | InventoryItem | Ajuste (inventário/correção), evento de ajuste |
| **CreatePurchaseOrder** | PurchaseOrder | Cria pedido com linhas, publica `PurchaseOrderCreated` |
| **ReceivePurchaseOrder** | PurchaseOrder | Registra recebimento, dispara `AddStock` + `PurchaseOrderReceived` |
| **ReserveStock** | InventoryItem | Reserva quantidade para requisição (opcional) |

### 5.3 Consultas (Read Side)

| Query | Read Model | Uso |
|-------|------------|-----|
| **GetInventoryLevels** | `InventoryLevelView` (productId, locationId, quantity, lastMovement) | Dashboards, telas de saldo |
| **GetLowStockItems** | Mesma vista + filtro quantity ≤ reorderPoint | Alertas, sugestão de compra |
| **GetStockHistory** | `MovementHistoryView` (movimento por produto/local/período) | Histórico, auditoria |
| **GetProductCatalog** | `ProductCatalogView` (produtos ativos com categoria, SKU) | Cadastro, seleção em pedidos |
| **GetPurchaseOrders** | `PurchaseOrderView` (pedidos e status) | Compras, recebimento |
| **GetInventoryValuation** | Projeção valor (quantity × cost) por produto/local/categoria | Relatório financeiro |

Read models podem ser **tabelas dedicadas** atualizadas por handlers de eventos (ex.: ao receber `StockAdded`, atualizar `InventoryLevelView` e acrescentar linha em `MovementHistoryView`).

### 5.4 Otimização para Dashboards e Relatórios

- **Vistas materializadas** por contexto: inventário atual, movimentações do mês, top produtos por consumo.
- **Cache** (Redis/Memcached) para consultas quentes (ex.: saldo por produto principal).
- **Índices** específicos por query (locationId + productId, data, categoria).
- **Leitura em réplicas** do banco para não sobrecarregar a escrita.
- **Data warehouse** ou lake (opcional) para relatórios históricos e analíticos.

---

## 6. Arquitetura Orientada a Eventos

O sistema é desenhado em torno de **eventos de domínio**: quem executa uma ação publica um evento; outros componentes reagem sem acoplamento direto.

### 6.1 Fluxo de Exemplo

```
StockRemoved → [evento] → LowStockDetected (se saldo ≤ ponto de pedido)
                         → MovementHistoryView atualizado
                         → Auditoria registrada

LowStockDetected → [evento] → Sugestão de compra / CreatePurchaseOrder (automático ou manual)

PurchaseOrderCreated → [evento] → Notificação ao fornecedor (adapter)
                                 → Read model de pedidos atualizado

PurchaseOrderReceived → [evento] → AddStock (entrada no estoque)
                                  → StockAdded publicado
                                  → Atualização de InventoryLevelView
```

### 6.2 Produtores de Eventos

- **Application layer (command handlers):** após persistir o agregado, publica eventos no barramento (ex.: `StockRemoved`, `PurchaseOrderCreated`).
- **Domain layer:** define os eventos; a aplicação preenche payload e chama a porta `IEventPublisher`.

### 6.3 Consumidores de Eventos

| Evento | Consumidor | Ação |
|--------|------------|------|
| StockAdded / StockRemoved / StockTransferred | InventoryLevelView updater | Atualiza saldo e última movimentação |
| Idem | MovementHistoryView updater | Insere linha no histórico |
| Idem | Auditoria | Registra em log de auditoria |
| LowStockDetected | Procurement service | Cria sugestão ou pedido (regra de negócio) |
| PurchaseOrderCreated | Notificador / ERP adapter | Envia para fornecedor ou ERP |
| PurchaseOrderReceived | Inventory command | Dispara AddStock e publica StockAdded |
| ProductCreated | Read model catalog | Insere/atualiza ProductCatalogView |

### 6.4 Propagação de Eventos

- **In-process:** barramento em memória (mediator/event bus) — mesmo processo, baixa latência.  
- **Message broker (recomendado para escala):** RabbitMQ (exchanges + queues) ou Kafka (topics).  
  - **RabbitMQ:** uma exchange por tipo de evento, queues por consumidor; at-most-once ou at-least-once com ack.  
  - **Kafka:** um topic por tipo (ou por bounded context); consumer groups por tipo de consumidor; retenção e replay.

### 6.5 Consistência Eventual

- **Escrita:** transação local (agregado + evento outbox ou publicação síncrona) garante que “comando aplicado” implica “evento gerado”.
- **Leitura:** read models são atualizados de forma assíncrona; por um curto período, consultas podem retornar dados ainda não atualizados.
- **Estratégias:**  
  - **Outbox pattern:** gravar evento na mesma transação do agregado; processo worker publica no broker — evita perda e duplicação se idempotente.  
  - **Idempotência:** consumidores usam `eventId` (ou aggregateId + version) para ignorar duplicatas.  
  - **Saga (se necessário):** para fluxos que envolvem múltiplos contextos (ex.: reservar estoque + criar pedido de compra), compensação em caso de falha.

---

## 7. Arquitetura de Dados

### 7.1 Banco Relacional (Transacional / Write Model)

Schema conceitual principal:

```sql
-- Product Catalog
products (id, sku, name, description, category_id, unit, reorder_point, min_stock, max_stock, active, created_at, updated_at)
product_categories (id, code, name, parent_id)

-- Inventory
warehouse_locations (id, code, name, type, parent_id)
inventory_items (id, product_id, location_id, quantity, unit_cost, version, updated_at)
stock_movements (id, type, product_id, location_id_from, location_id_to, quantity, reason, reference_id, user_id, created_at)

-- Procurement
suppliers (id, name, document, contact, active)
purchase_orders (id, number, supplier_id, status, ordered_at, expected_at)
purchase_order_lines (id, purchase_order_id, product_id, quantity, unit_price, quantity_received)
```

- **inventory_items**: uma linha por (product_id, location_id); `version` para concorrência otimista.
- **stock_movements**: registro imutável de cada movimento (histórico e auditoria).

### 7.2 Event Store (Opcional — Event Sourcing)

Se optar por Event Sourcing para agregados críticos (ex.: inventário):

- **event_store**: (stream_id, version, event_type, payload, occurred_at).  
- **stream_id** = aggregateId (ex.: inventoryItemId); reconstitição do agregado = replay dos eventos em ordem.
- **Snapshots** opcionais (aggregateId, version, state_json) para não reprocessar todo o histórico.

Vantagem: auditoria total e reprocessamento de read models; custo: complexidade e modelo de consulta (queries por estado atual exigem projeções).

### 7.3 Read Models (CQRS)

- **inventory_levels_view**: (product_id, location_id, quantity, last_movement_at) — atualizado por eventos.
- **movement_history_view**: (movement_id, product_id, location_id, type, quantity, date, reference) — append por evento.
- **product_catalog_view**: cópia desnormalizada para listagens e filtros.
- **low_stock_view** ou query sobre inventory_levels_view + products.reorder_point.

### 7.4 Cache (Opcional)

- **Redis:** chave `inventory:{productId}:{locationId}` → quantidade; TTL curto (ex.: 60s) ou invalidação por evento.
- Uso: telas de saldo e validação rápida “tem estoque?” antes de criar reserva.

### 7.5 Estratégias de Consistência

| Cenário | Estratégia |
|---------|------------|
| Comando + escrita do agregado | Transação única; evento em outbox na mesma transação ou publicação após commit. |
| Read model | Assíncrona; aceitar eventual consistency; UI pode mostrar “atualizando” se necessário. |
| Duplicidade de evento | Idempotência no consumidor (eventId ou chave natural). |
| Falha no consumidor | Retry com backoff; dead-letter queue; reprocessamento manual se necessário. |

---

## 8. Modelo C4

### 8.1 Nível 1 — Diagrama de Contexto

```mermaid
flowchart LR
    subgraph Actors["Atores"]
        operador[Operador Almoxarifado]
        gestor[Gestor]
        compras[Compras]
        admin[Administrador]
    end
    subgraph System["Sistema"]
        almox[Sistema de Gestão de Almoxarifado]
    end
    subgraph External["Sistemas Externos"]
        erp[ERP]
        fornecedores[APIs Fornecedores]
        bi[Ferramentas BI]
    end
    operador --> almox
    gestor --> almox
    compras --> almox
    admin --> almox
    almox --> erp
    almox --> fornecedores
    almox --> bi
```

### 8.2 Nível 2 — Diagrama de Containers

```mermaid
flowchart TB
    user[Usuário]
    subgraph App["Sistema Almoxarifado"]
        web[Web App - Next.js/React]
        api[API Backend - Node/Nest ou .NET]
        workers[Event Workers]
    end
    db[(PostgreSQL)]
    mq[RabbitMQ/Kafka]
    erp[ERP]
    user -->|HTTPS| web
    web -->|REST/GraphQL| api
    api -->|SQL| db
    api -->|Publica eventos| mq
    workers -->|Consome| mq
    workers -->|Atualiza projeções| db
    workers -->|Integração| erp
```

### 8.3 Nível 3 — Diagrama de Componentes (Backend API)

```mermaid
flowchart TB
    subgraph API["API Backend"]
        subgraph "Product Catalog"
            PC_CMD[ProductCommandHandler]
            PC_QUERY[ProductQueryHandler]
            PC_REPO[ProductRepository]
        end
        subgraph "Inventory"
            INV_CMD[InventoryCommandHandler]
            INV_QUERY[InventoryQueryHandler]
            INV_REPO[InventoryRepository]
        end
        subgraph "Procurement"
            PO_CMD[PurchaseOrderCommandHandler]
            PO_QUERY[PurchaseOrderQueryHandler]
            PO_REPO[PurchaseOrderRepository]
        end
        subgraph "Reporting"
            RPT_QUERY[ReportQueryHandler]
            RPT_VIEW[View Repositories]
        end
        EB[EventBus]
    end
    INV_CMD --> INV_REPO
    INV_CMD --> EB
    INV_QUERY --> RPT_VIEW
    PO_CMD --> PO_REPO
    PO_CMD --> EB
    RPT_QUERY --> RPT_VIEW
```

### 8.4 Nível 4 — Exemplo de Interfaces (Código)

```csharp
// Ports (interfaces) - Domain/Application
public interface IInventoryRepository
{
    Task<InventoryItem?> GetByProductAndLocationAsync(ProductId productId, LocationId locationId, CancellationToken ct);
    Task SaveAsync(InventoryItem aggregate, CancellationToken ct);
}

public interface IEventPublisher
{
    Task PublishAsync(DomainEvent evt, CancellationToken ct);
}

// Command handler (application)
public class AddStockHandler : ICommandHandler<AddStockCommand>
{
    private readonly IInventoryRepository _repo;
    private readonly IEventPublisher _events;
    public async Task Handle(AddStockCommand cmd, CancellationToken ct)
    {
        var item = await _repo.GetByProductAndLocationAsync(cmd.ProductId, cmd.LocationId, ct)
            ?? InventoryItem.Create(cmd.ProductId, cmd.LocationId);
        item.AddStock(Quantity.From(cmd.Quantity), cmd.Reason, cmd.Reference);
        await _repo.SaveAsync(item, ct);
        await _events.PublishAsync(item.PopDomainEvents(), ct);
    }
}
```

---

*Continua em [ARCHITECTURE-SCALABILITY-NFR-WORKFLOWS.md](./ARCHITECTURE-SCALABILITY-NFR-WORKFLOWS.md) (escalabilidade, NFRs, workflows e pseudo-código).*
