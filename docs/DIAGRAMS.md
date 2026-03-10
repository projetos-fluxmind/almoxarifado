# Diagramas — Sistema de Gestão de Almoxarifado

## Fluxo de eventos: Reposição automática

```mermaid
sequenceDiagram
    participant U as Usuário
    participant API as API
    participant Inv as Inventory Aggregate
    participant DB as Database
    participant MQ as Message Broker
    participant Low as LowStock Handler
    participant Proc as Procurement
    participant Ext as Fornecedor/ERP

    U->>API: RemoveStock(produto, qty)
    API->>Inv: RemoveStock
    Inv->>Inv: Valida saldo, reduz quantidade
    Inv->>DB: Persiste + movimento
    API->>MQ: Publica StockRemoved
    API-->>U: 200 OK

    MQ->>Low: StockRemoved
    Low->>DB: Consulta saldo vs reorderPoint
    alt Saldo <= Ponto de pedido
        Low->>MQ: Publica LowStockDetected
        MQ->>Proc: LowStockDetected
        Proc->>Proc: Cria sugestão / Pedido
        Proc->>DB: Persiste PurchaseOrder
        Proc->>MQ: PurchaseOrderCreated
        MQ->>Ext: Notifica fornecedor / ERP
    end
```

## Ciclo de vida do estoque (alto nível)

```mermaid
stateDiagram-v2
    [*] --> Cadastrado: ProductCreated
    Cadastrado --> EmEstoque: Recebimento (StockAdded)
    EmEstoque --> EmEstoque: Saída (StockRemoved)
    EmEstoque --> EmEstoque: Transferência (StockTransferred)
    EmEstoque --> EstoqueBaixo: Saldo <= reorderPoint
    EstoqueBaixo --> PedidoCriado: CreatePurchaseOrder
    PedidoCriado --> EmEstoque: Recebimento (PurchaseOrderReceived)
```

## Hexagonal — Visão de camadas

```mermaid
flowchart TB
    subgraph External["Mundo externo"]
        HTTP[Clientes HTTP]
        MQ_IN[Broker - mensagens]
    end
    subgraph AdaptersIn["Adapters de entrada"]
        REST[REST Adapter]
    end
    subgraph Ports["Portas"]
        Commands[Command Handlers]
        Queries[Query Handlers]
        IRepo[IRepository]
        IEvents[IEventPublisher]
    end
    subgraph Application["Application"]
        UC[Use Cases]
    end
    subgraph Domain["Domain"]
        Agg[Aggregates]
        Ev[Domain Events]
    end
    subgraph AdaptersOut["Adapters de saída"]
        RepoImpl[Repository impl]
        EventImpl[Event Publisher impl]
    end
    subgraph Data["Infraestrutura"]
        DB[(Database)]
        MQ_OUT[Broker]
    end
    HTTP --> REST --> Commands
    Commands --> UC
    Queries --> UC
    UC --> Agg
    UC --> IRepo
    UC --> IEvents
    IRepo --> RepoImpl --> DB
    IEvents --> EventImpl --> MQ_OUT
```

## Bounded Contexts e comunicação

```mermaid
flowchart LR
    subgraph Catalog["Product Catalog"]
        P[Product]
    end
    subgraph Inventory["Inventory Management"]
        I[InventoryItem]
        M[StockMovement]
    end
    subgraph Procurement["Procurement"]
        PO[PurchaseOrder]
        S[Supplier]
    end
    subgraph Reporting["Reporting"]
        V[Read Models / Views]
    end
    P -->|ProductCreated| I
    P -->|ProductCreated| V
    I -->|StockAdded/Removed/Transferred| V
    PO -->|PurchaseOrderReceived| I
    I -->|LowStockDetected| PO
    PO -->|PurchaseOrderCreated| V
```

## Modelo de dados (entidades principais)

```mermaid
erDiagram
    products ||--o{ inventory_items : "tem"
    warehouse_locations ||--o{ inventory_items : "contém"
    products }o--o{ stock_movements : "movimentado em"
    warehouse_locations ||--o{ stock_movements : "origem/destino"
    suppliers ||--o{ purchase_orders : "fornece"
    purchase_orders ||--o{ purchase_order_lines : "contém"
    products ||--o{ purchase_order_lines : "referenciado em"
    product_categories ||--o{ products : "categoriza"

    products {
        uuid id PK
        string sku UK
        string name
        uuid category_id FK
        decimal reorder_point
        decimal min_stock
        decimal max_stock
    }
    inventory_items {
        uuid id PK
        uuid product_id FK
        uuid location_id FK
        decimal quantity
        decimal unit_cost
        int version
    }
    stock_movements {
        uuid id PK
        string type
        uuid product_id FK
        uuid location_id FK
        decimal quantity
        string reason
        timestamp created_at
    }
    purchase_orders {
        uuid id PK
        string number UK
        uuid supplier_id FK
        string status
    }
```
