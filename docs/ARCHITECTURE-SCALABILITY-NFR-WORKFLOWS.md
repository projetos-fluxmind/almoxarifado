# Arquitetura Almoxarifado — Escalabilidade, NFRs e Workflows

## 9. Escalabilidade e Trade-offs

### 9.1 Monólito vs Microserviços

| Critério | Monólito | Microserviços |
|----------|----------|----------------|
| **Equipe** | Pequena, mesma stack | Múltiplas equipes, ownership por serviço |
| **Deploy** | Um artefato, deploy único | Deploys independentes por serviço |
| **Consistência** | Transações locais mais simples | Saga ou eventos para cross-service |
| **Operação** | Menos moving parts | Mais redes, observabilidade e gestão |
| **Escala** | Escala vertical + leitura (réplicas) | Escala horizontal por serviço |

**Recomendação para almoxarifado:**  
- **Monólito modular** (módulos Catalog, Inventory, Procurement, Reporting) com **CQRS e eventos internos** é adequado para a maioria dos casos (uma organização, um ou poucos almoxarifados).  
- **Microserviços** quando houver múltiplas unidades de negócio, times distintos por domínio, ou necessidade de escalar componentes específicos (ex.: workers de integração ERP) de forma independente.  
- Estratégia evolutiva: começar monólito bem modularizado; extrair primeiro os **workers e integrações** para processos separados; depois, se necessário, separar contextos em serviços (ex.: Procurement como serviço).

### 9.2 Event Sourcing vs CRUD Tradicional

| Aspecto | CRUD | Event Sourcing |
|---------|------|----------------|
| **Modelo** | Estado atual persistido | Sequência de eventos; estado = replay |
| **Auditoria** | Log de mudanças ou tabela de histórico | Inerente (cada evento é o fato) |
| **Temporal** | Consultas “como estava na data X” exigem snapshots | Replay até a data desejada |
| **Complexidade** | Menor | Maior (versioning, snapshots, projeções) |
| **Performance leitura** | Direta (uma linha por agregado) | Pode exigir snapshot + replay |

**Recomendação:**  
- **CRUD + eventos de domínio** (eventos publicados após persistir estado) atende bem almoxarifado: auditoria via `stock_movements` e eventos; read models atualizados por handlers.  
- **Event Sourcing** justifica-se se requisitos de auditoria forem extremos (regulatório, replay completo) ou se houver necessidade forte de “time travel” e reprocessamento de regras sobre o histórico.

### 9.3 Complexidade CQRS vs Performance

- **Sem CQRS:** mesmo modelo para escrita e leitura; relatórios pesados podem disputar recursos com transações.  
- **Com CQRS:** read models otimizados por caso de uso; eventual consistency e mais componentes para manter.  
- **Quando usar:**  
  - CQRS vale a pena quando há **muitas consultas diferentes** (dashboards, relatórios, listagens) e carga de leitura >> escrita.  
  - Para almoxarifado com relatórios e alertas de estoque baixo, **CQRS com read models simples** (vistas atualizadas por eventos) é um bom equilíbrio; evite CQRS “pesado” (event sourcing + muitas projeções) a menos que haja demanda clara.

### 9.4 Consistência vs Disponibilidade (CAP)

- Em prática: **CP** (consistência + tolerância a partição) para a **escrita** do agregado (uma transação, um banco).  
- **Leitura:** aceitar **eventual consistency** nas vistas (AP em leitura) permite disponibilidade e escalabilidade de consultas.  
- **Estratégia:** escrita forte (evitar saldo negativo); leitura eventual com indicador de “atualizado em” se a UI precisar deixar claro que o dado pode estar em atualização.

---

## 10. Requisitos Não-Funcionais

### 10.1 Performance

- **Latência de comando:** objetivo < 500 ms (p95) para AddStock, RemoveStock, TransferStock.  
- **Latência de consulta:** listagens e dashboards < 200 ms (p95); relatórios pesados podem ser assíncronos (job + download).  
- **Throughput:** dimensionar para pico de movimentações (ex.: 100–500 movimentos/minuto por instância).  
- **Técnicas:** índices por (product_id, location_id), (location_id, created_at); connection pooling; leitura em réplica; cache para saldos quentes.

### 10.2 Escalabilidade

- **Vertical:** aumento de recursos da instância (CPU/memória) para o monólito.  
- **Horizontal:**  
  - **API:** múltiplas instâncias atrás de load balancer; stateless.  
  - **Workers:** múltiplos consumidores na mesma fila (competing consumers).  
  - **Leitura:** réplicas de leitura do banco; read models podem estar em banco dedicado ou data store separado.

### 10.3 Tolerância a Falhas

- **Banco:** réplica com failover automático; transações idempotentes onde possível.  
- **Broker:** filas persistentes; retry com backoff; dead-letter queue e alertas.  
- **Integrações externas:** timeouts; circuit breaker; não bloquear o fluxo principal (ex.: notificação ERP assíncrona).  
- **Idempotência:** chave de idempotência em comandos críticos (ex.: recebimento de pedido) para retry seguro.

### 10.4 Observabilidade

- **Logs:** estruturados (JSON); correlation id por requisição; níveis por ambiente (debug em dev, info/warn em prod).  
- **Métricas:**  
  - Comandos: taxa, latência, erros.  
  - Eventos: publicados, consumidos, atraso de processamento.  
  - Negócio: movimentações/hora, itens em estoque baixo, pedidos pendentes.  
- **Rastreamento:** distributed tracing (OpenTelemetry) entre API → DB e API → broker → workers.  
- **Alertas:** falha de consumer, fila crescendo, erro de integração ERP, disponibilidade da API.

### 10.5 Segurança

- **Autenticação:** SSO/OAuth2 ou JWT; por usuário ou sistema (integrações).  
- **Autorização:** RBAC (operador, gestor, compras, admin); checagem por recurso (ex.: local, produto).  
- **Dados:** conexões TLS; dados sensíveis (ex.: dados de fornecedor) mascarados em logs.  
- **Auditoria:** quem fez o quê e quando; tabela de auditoria ou log imutável; eventos de domínio como fonte de verdade para ações.

### 10.6 Auditoria

- **O que:** toda alteração de estoque (tipo, quantidade, motivo, usuário, data); criação/edição de pedidos; alterações de cadastro relevantes.  
- **Onde:** tabela `stock_movements` + eventos; opcional tabela `audit_log` com entity_id, action, payload, user_id, timestamp.  
- **Retenção e conformidade:** política de retenção definida; exportação para ferramentas de compliance se necessário.

---

## 11. Workflows de Exemplo

### 11.1 Criação de Produto

```text
1. Usuário (admin/gestor) preenche formulário: nome, SKU, categoria, unidade, ponto de pedido, estoque mínimo/máximo.
2. API recebe CreateProductCommand.
3. ProductCommandHandler valida SKU único, cria entidade Product, persiste via ProductRepository.
4. Publica evento ProductCreated.
5. Consumidor atualiza ProductCatalogView (read model).
6. Resposta 201 + ProductId ao cliente.
```

### 11.2 Entrada de Estoque (Recebimento de Fornecedor)

```text
1. Usuário seleciona PurchaseOrder e informa quantidades recebidas por linha (e opcionalmente documento/lote).
2. API recebe ReceivePurchaseOrderCommand.
3. PurchaseOrderCommandHandler carrega agregado PurchaseOrder, aplica recebimento (atualiza quantity_received por linha).
4. Para cada linha recebida, emite comando interno AddStock(productId, locationId, quantity, reason: "Recebimento", reference: orderId).
5. InventoryCommandHandler executa AddStock: carrega/cria InventoryItem, adiciona quantidade, persiste movimento, publica StockAdded.
6. Publica evento PurchaseOrderReceived.
7. Workers: atualizam read models (inventory_levels, movement_history); opcionalmente notificam ERP ou fornecedor.
8. Resposta 200 com resumo do recebimento.
```

### 11.3 Saída de Estoque (Consumo por Departamento)

```text
1. Usuário informa produto, local, quantidade e motivo (ex.: “Requisição Departamento X”).
2. API recebe RemoveStockCommand.
3. InventoryCommandHandler carrega InventoryItem(productId, locationId), chama item.RemoveStock(quantity, reason, reference).
4. Domínio valida: quantity <= item.Quantity; aplica redução; gera evento StockRemoved.
5. Persiste agregado e movimento; publica StockRemoved.
6. Consumidor: atualiza InventoryLevelView; insere em MovementHistoryView; verifica se saldo <= reorderPoint.
7. Se saldo <= reorderPoint: publica LowStockDetected.
8. Consumidor de LowStockDetected: cria registro de sugestão de compra ou notifica Compras (ou dispara CreatePurchaseOrder automático conforme política).
9. Resposta 200 com novo saldo.
```

### 11.4 Detecção Automática de Estoque Baixo

```text
1. Após cada StockRemoved (e opcionalmente StockTransferred/StockAdded), handler verifica: currentQty <= product.ReorderPoint.
2. Se sim, publica LowStockDetected(productId, locationId, currentQty, reorderPoint).
3. Serviço de Procurement (ou worker) consome LowStockDetected:
   - Calcula quantidade a comprar (ex.: max - current ou fórmula fixa).
   - Cria sugestão de compra ou rascunho de PurchaseOrder (ou notifica fila de aprovação).
4. Gestor/Compras aprova e confirma pedido → CreatePurchaseOrder → PurchaseOrderCreated → notificação fornecedor.
```

### 11.5 Geração de Pedido de Compra

```text
1. Entrada: lista de itens (productId, quantitySuggested) ou trigger a partir de LowStockDetected.
2. Usuário seleciona fornecedor e ajusta quantidades/preços (ou usa sugestão).
3. API recebe CreatePurchaseOrderCommand(supplierId, lines[]).
4. PurchaseOrderCommandHandler cria agregado PurchaseOrder com linhas, persiste, publica PurchaseOrderCreated.
5. Worker consome PurchaseOrderCreated: envia pedido para API do fornecedor ou gera documento (PDF/EDI); opcionalmente envia resumo para ERP.
6. Resposta 201 + PurchaseOrderId.
```

---

## 12. Entregáveis — Resumo e Pseudo-código

### 12.1 Documentos e Diagramas Produzidos

- **ARCHITECTURE.md:** contexto do sistema, pensamento sistêmico, DDD (entidades, VOs, agregados, eventos, bounded contexts), arquitetura hexagonal.  
- **ARCHITECTURE-CQRS-EVENTS.md:** CQRS (comandos e queries), arquitetura orientada a eventos, arquitetura de dados, modelo C4 (Context, Container, Component, exemplo de código).  
- **ARCHITECTURE-SCALABILITY-NFR-WORKFLOWS.md:** escalabilidade e trade-offs, NFRs, workflows passo a passo, pseudo-código de domínio.

### 12.2 Diagramas (Mermaid/Texto)

- Diagramas de fluxo (fluxos, ciclos de retroalimentação).  
- Bounded contexts (DDD).  
- Hexagonal (camadas e portas/adapters).  
- C4: Contexto, Containers, Componentes.  
- Fluxo de eventos: StockRemoved → LowStockDetected → PurchaseOrderCreated → SupplierNotified.

### 12.3 Modelo de Dados (Resumo)

- **Write:** products, product_categories, warehouse_locations, inventory_items, stock_movements, suppliers, purchase_orders, purchase_order_lines.  
- **Read:** inventory_levels_view, movement_history_view, product_catalog_view (e derivados).  
- **Eventual:** event_outbox (ou publicação direta para broker).

### 12.4 Pseudo-código — Lógica de Domínio (Núcleo)

```csharp
// Domain: InventoryItem (aggregate root)
class InventoryItem {
    ProductId ProductId;
    LocationId LocationId;
    Quantity Quantity;
    int Version;
    List<DomainEvent> _domainEvents;

    void AddStock(Quantity qty, string reason, string reference) {
        if (qty.Value <= 0) throw new DomainException("Quantity must be positive");
        Quantity = Quantity.Add(qty);
        _domainEvents.Add(new StockAdded(ProductId, LocationId, qty, reason, reference));
    }

    void RemoveStock(Quantity qty, string reason, string reference) {
        if (qty.Value <= 0) throw new DomainException("Quantity must be positive");
        if (Quantity.LessThan(qty)) throw new DomainException("Insufficient stock");
        Quantity = Quantity.Subtract(qty);
        _domainEvents.Add(new StockRemoved(ProductId, LocationId, qty, reason, reference));
    }

    IEnumerable<DomainEvent> PopDomainEvents() {
        var events = _domainEvents.ToList();
        _domainEvents.Clear();
        return events;
    }
}

// Domain: Check for low stock (can be in same handler after persistence)
void AfterStockRemoved(InventoryItem item, Product product) {
    if (item.Quantity.Value <= product.ReorderPoint)
        _eventPublisher.Publish(new LowStockDetected(
            item.ProductId, item.LocationId, item.Quantity, product.ReorderPoint));
}
```

```csharp
// Application: AddStockCommandHandler
class AddStockHandler : ICommandHandler<AddStockCommand> {
    public async Task Handle(AddStockCommand cmd, CancellationToken ct) {
        var item = await _inventoryRepo.GetByProductAndLocationAsync(cmd.ProductId, cmd.LocationId, ct)
            ?? InventoryItem.Create(cmd.ProductId, cmd.LocationId);
        item.AddStock(Quantity.From(cmd.Quantity), cmd.Reason, cmd.Reference);
        await _inventoryRepo.SaveAsync(item, ct);
        await _eventPublisher.PublishAllAsync(item.PopDomainEvents(), ct);
    }
}
```

---

Este desenho reflete uma **arquitetura em nível enterprise**, pronta para evoluir: múltiplos locais (multi-warehouse), mais integrações e maior escala de leitura/escrita, mantendo domínio rico, CQRS e eventos como base.
