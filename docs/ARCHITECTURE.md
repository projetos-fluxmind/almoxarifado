# Arquitetura do Sistema de Gestão de Almoxarifado

**Documento de Arquitetura de Software — Nível Enterprise**

Sistema de controle de estoque para almoxarifado, baseado em DDD, Arquitetura Hexagonal, CQRS e sistemas orientados a eventos.

---

## 1. Contexto do Sistema

### 1.1 Visão Geral

O **Sistema de Gestão de Almoxarifado** é usado em ambientes de armazenagem onde colaboradores gerenciam materiais consumidos internamente por departamentos. O foco é **controle de materiais, suprimentos e logística interna**, não vendas ao cliente final.

### 1.2 Operações Principais

| Operação | Descrição |
|----------|-----------|
| Cadastro de produtos/materiais | Registro de itens com categorias, unidades e regras de estoque |
| Recebimento de fornecedores | Entrada de mercadorias com conferência e documentação |
| Movimentações de estoque | Entradas, saídas, transferências entre locais |
| Acompanhamento de níveis | Saldos em tempo (quase) real por produto e local |
| Detecção de estoque baixo | Alertas e pontos de pedido (reorder point) |
| Sugestões de compra | Cálculo de necessidade e propostas de pedidos |
| Relatórios de inventário | Físico, valorizado, movimentações, auditoria |
| Auditoria de movimentações | Rastreabilidade e conformidade |

### 1.3 Usuários e Papéis

| Ator | Responsabilidades |
|------|-------------------|
| **Operador de almoxarifado** | Recebimento, baixa, transferência, contagem |
| **Gestor** | Aprovações, relatórios, parâmetros de estoque |
| **Compras** | Pedidos de compra, integração com fornecedores |
| **Administrador** | Cadastros, usuários, integrações, configuração |

### 1.4 Sistemas Externos (Integrações Opcionais)

- **ERP** — sincronização de centros de custo, contabilidade, ordens
- **Sistemas de compras** — cotações, pedidos, ASN
- **APIs de fornecedores** — status de pedidos, EDI
- **Ferramentas de BI/Reporting** — extração para dashboards externos

---

## 2. Pensamento Sistêmico

O almoxarifado é modelado como **sistema dinâmico com estoques, fluxos e ciclos de retroalimentação**.

### 2.1 Estoques (Stocks)

Variáveis que acumulam quantidade ao longo do tempo:

```
┌─────────────────────────────────────────────────────────────────┐
│  ESTOQUES                                                        │
├─────────────────────────────────────────────────────────────────┤
│  • Nível de estoque por produto/local (unidades)                 │
│  • Pedidos de compra em aberto (quantidade comprometida)         │
│  • Reservas por requisição/departamento                          │
│  • Valor em estoque (custo × quantidade)                         │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Fluxos (Flows)

Taxas que alteram os estoques:

| Fluxo | Direção | Efeito no estoque |
|-------|---------|-------------------|
| **Entrada** | Fornecedor → Almoxarifado | Aumenta saldo |
| **Saída** | Almoxarifado → Departamento/Consumo | Reduz saldo |
| **Transferência** | Local A → Local B | Reduz em A, aumenta em B |
| **Devolução** | Departamento → Almoxarifado | Aumenta saldo |
| **Ajuste** | Sistema (inventário, correção) | Aumenta ou reduz conforme tipo |

### 2.3 Ciclos de Retroalimentação

```mermaid
flowchart LR
    subgraph "Loop de Reposição"
        A[Estoque Baixo] --> B[Detecção]
        B --> C[Sugestão de Compra]
        C --> D[Pedido de Compra]
        D --> E[Recebimento]
        E --> A
    end
```

- **Retroalimentação negativa (estabilizadora):** estoque baixo → geração de pedido → recebimento → estoque sobe. Objetivo: manter nível entre mínimo e máximo.
- **Retroalimentação positiva (amplificadora):** pico de demanda → múltiplos pedidos → atrasos de fornecedor → mais pedidos. Mitigação: limites, aprovações, lead time.

### 2.4 Gargalos Típicos

| Gargalo | Impacto | Mitigação na arquitetura |
|---------|---------|---------------------------|
| Conferência manual no recebimento | Atraso na disponibilidade | Workflow assíncrono, eventos |
| Aprovação de pedidos | Atraso na reposição | Regras de auto-aprovação, SLA |
| Escrituração síncrona pesada | Latência nas operações | CQRS, escrita assíncrona de leitura |
| Relatórios no banco transacional | Contenção | Read models, cache, warehouse de dados |

### 2.5 Eventos que Alteram o Estado

- **Operacionais:** `StockAdded`, `StockRemoved`, `StockTransferred`, `PurchaseOrderReceived`
- **Regras de negócio:** `LowStockDetected`, `ReorderPointReached`, `ReservationExpired`
- **Sistema:** `ProductCreated`, `LocationCreated`, `InventoryAdjusted`

O **ciclo de vida do estoque** é: **cadastro → recebimento → disponibilidade → reserva (opcional) → saída/consumo → (reposição)**. O modelo orientado a eventos permite rastrear cada transição e disparar processos (alertas, compras, auditoria) de forma desacoplada.

---

## 3. Domain-Driven Design (DDD)

### 3.1 Linguagem Ubíqua (resumo)

| Termo | Significado |
|-------|-------------|
| **Produto** | Item cadastrado no catálogo (material, insumo) identificado por SKU |
| **Item de estoque** | Instância de produto em um local, com quantidade e custo |
| **Local** | Endereço físico ou lógico (prateleira, armazém, filial) |
| **Movimentação** | Evento que altera quantidade (entrada, saída, transferência, ajuste) |
| **Pedido de compra** | Solicitação formal a fornecedor para reposição |
| **Ponto de pedido** | Nível mínimo que dispara sugestão/reposição |
| **Lote** | Agrupamento opcional para rastreabilidade (validade, série) |

### 3.2 Entidades

**Product**  
- Identidade: `ProductId`  
- Atributos: nome, descrição, SKU (VO), categoria (VO), unidade de medida, ativo, regras de estoque (mínimo, máximo, ponto de pedido)  
- Responsabilidade: garantir invariantes do catálogo (SKU único, categoria válida).

**InventoryItem**  
- Identidade: `(ProductId, LocationId)` ou `InventoryItemId`  
- Atributos: produto, local, quantidade (VO), custo unitário, último movimento  
- Responsabilidade: garantir que quantidade não fique negativa e que movimentações sejam consistentes.

**WarehouseLocation**  
- Identidade: `LocationId`  
- Atributos: código (VO LocationCode), nome, tipo (armazém, filial, célula), pai (hierarquia)  
- Responsabilidade: manter hierarquia e códigos únicos.

**Supplier**  
- Identidade: `SupplierId`  
- Atributos: nome, documento, contato, ativo  
- Usado no contexto de Compras.

**PurchaseOrder**  
- Identidade: `PurchaseOrderId`  
- Atributos: número, fornecedor, itens (produto, quantidade, preço), status, datas  
- Responsabilidade: ciclo de vida do pedido (rascunho → enviado → parcialmente recebido → recebido).

**StockMovement**  
- Identidade: `MovementId`  
- Atributos: tipo (entrada/saída/transferência/ajuste), produto, local(s), quantidade (VO), motivo, referência (documento, usuário)  
- Pode ser entidade ou representação de um evento de domínio persistido.

### 3.3 Value Objects

| VO | Atributos | Invariantes |
|----|-----------|-------------|
| **SKU** | `value: string` | Não vazio, formato definido, imutável |
| **Quantity** | `value: number`, `unit: string` | ≥ 0, unidade compatível com produto |
| **LocationCode** | `value: string` | Não vazio, único no contexto do pai |
| **ProductCategory** | `code: string`, `name: string` | Hierarquia opcional |
| **Money** | `amount: number`, `currency: string` | amount ≥ 0 |
| **DateRange** | `from: Date`, `to: Date` | from ≤ to |

### 3.4 Agregados

**InventoryAggregate**  
- **Raiz:** `InventoryItem` (ou uma raiz que agrupa item + movimentações recentes, conforme modelo escolhido).  
- **Regra:** toda alteração de quantidade passa pela raiz; uma movimentação gera evento de domínio e atualiza quantidade.  
- **Consistência:** dentro do agregado, quantidade é sempre consistente com a sequência de movimentos aplicados.

**PurchaseOrderAggregate**  
- **Raiz:** `PurchaseOrder`.  
- **Entidades internas:** `PurchaseOrderLine` (produto, quantidade, preço).  
- **Regra:** criação e alteração de linhas e status apenas via raiz; recebimento parcial atualiza linhas e pode emitir eventos para o contexto de estoque.

### 3.5 Eventos de Domínio

| Evento | Quando | Payload típico |
|--------|--------|-----------------|
| **ProductCreated** | Novo produto cadastrado | productId, sku, name, category |
| **StockAdded** | Entrada ou recebimento | productId, locationId, quantity, movementId, source |
| **StockRemoved** | Saída/consumo | productId, locationId, quantity, movementId, reason |
| **StockTransferred** | Transferência entre locais | productId, fromLocationId, toLocationId, quantity, movementId |
| **LowStockDetected** | Saldo ≤ ponto de pedido | productId, locationId, currentQty, reorderPoint |
| **PurchaseOrderCreated** | Pedido de compra criado/enviado | orderId, supplierId, lines[] |
| **PurchaseOrderReceived** | Recebimento (total/parcial) | orderId, lineId, quantityReceived |

### 3.6 Bounded Contexts

```mermaid
flowchart TB
    subgraph "Product Catalog"
        PC[Produtos, Categorias, SKU]
    end
    subgraph "Inventory Management"
        IM[Itens de Estoque, Locais, Movimentações]
    end
    subgraph "Procurement"
        PR[Fornecedores, Pedidos de Compra, Recebimentos]
    end
    subgraph "Reporting"
        RP[Read Models, Relatórios, Auditoria]
    end
    PC --> IM
    PR --> IM
    IM --> RP
    PR --> RP
```

| Contexto | Responsabilidade | Entidades principais |
|----------|------------------|----------------------|
| **Product Catalog** | Cadastro e vida do produto | Product, ProductCategory |
| **Inventory Management** | Saldos, locais, movimentações | InventoryItem, WarehouseLocation, StockMovement |
| **Procurement** | Compras e recebimento | Supplier, PurchaseOrder |
| **Reporting** | Consultas, relatórios, auditoria | Projeções/read models, logs de auditoria |

**Relacionamentos:**  
- Catalog publica `ProductCreated`; Inventory e Procurement consomem.  
- Procurement emite `PurchaseOrderReceived`; Inventory aplica entrada e emite `StockAdded`.  
- Inventory emite eventos de movimento e `LowStockDetected`; Procurement e Reporting consomem.

---

## 4. Arquitetura Hexagonal (Ports and Adapters)

O domínio permanece **independente de infraestrutura**. A aplicação orquestra casos de uso e expõe/consome via portas (interfaces); adaptadores implementam detalhes técnicos.

### 4.1 Camadas

```mermaid
flowchart TB
    subgraph Adapters["Adapters (Infrastructure)"]
        REST[REST API]
        DB[(Database)]
        MQ[Message Queue]
        ERP[ERP Client]
    end
    subgraph Ports["Ports (Interfaces)"]
        API_PORT[In: HTTP API]
        PERSIST[Out: Repository]
        EVENTS[Out: Event Bus]
        EXT[Out: External Systems]
    end
    subgraph Application["Application (Use Cases)"]
        UC[Command/Query Handlers]
    end
    subgraph Domain["Domain"]
        AGG[Aggregates]
        EV[Domain Events]
    end
    REST --> API_PORT
    API_PORT --> UC
    UC --> AGG
    UC --> PERSIST
    UC --> EVENTS
    UC --> EXT
    PERSIST --> DB
    EVENTS --> MQ
    EXT --> ERP
```

### 4.2 Domínio (Core)

- **Entidades, VOs, eventos** conforme seção 3.  
- **Sem dependências** de frameworks, DB ou mensageria.  
- Regras de negócio vivem aqui (ex.: “não permitir quantidade negativa”, “calcular ponto de pedido”).

### 4.3 Portas (Interfaces)

**Portas de entrada (driver):**  
- `CreateProductCommand` / `AddStockCommand` / etc. — aplicação exposta como comandos.  
- `GetInventoryLevelsQuery` / `GetLowStockItemsQuery` — consultas.  
- A API REST/GraphQL apenas traduz HTTP em chamadas a essas portas.

**Portas de saída (driven):**  
- `IProductRepository`, `IInventoryRepository`, `IPurchaseOrderRepository` — persistência.  
- `IEventPublisher` — publicação de eventos de domínio.  
- `IERPClient`, `ISupplierGateway` — sistemas externos.

### 4.4 Adapters

| Adapter | Porta | Tecnologia exemplo |
|---------|--------|---------------------|
| **REST API** | Entrada de comandos/consultas | Express, Fastify, Nest, ASP.NET |
| **Database** | Repositories | PostgreSQL + Prisma/TypeORM/Dapper |
| **Message queue** | Event publisher/consumer | RabbitMQ, Kafka, SQS |
| **ERP** | Cliente externo | HTTP client, SDK do ERP |
| **Read model builder** | Consumidor de eventos | Subscriber que atualiza tabelas/projeções |

### 4.5 Acoplamento e Coesão

- **Baixo acoplamento:** domínio não conhece REST, SQL ou Kafka; apenas interfaces (portas). Troca de DB ou de broker não exige mudança no domínio.  
- **Alta coesão:** cada contexto (Catalog, Inventory, Procurement) agrupa regras e entidades relacionadas; use cases aplicam um fluxo claro (comando → agregado → persistência → eventos).

---

*Continua em [ARCHITECTURE-CQRS-EVENTS.md](./ARCHITECTURE-CQRS-EVENTS.md) (CQRS, eventos, dados, C4).*
