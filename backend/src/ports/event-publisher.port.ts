import type { DomainEvent } from '../domain/events/domain-event';

export type DomainEventPayload =
  | import('../domain/events/product.events').ProductCreatedEvent
  | import('../domain/events/stock.events').StockAddedEvent
  | import('../domain/events/stock.events').StockRemovedEvent
  | import('../domain/events/stock.events').StockTransferredEvent
  | import('../domain/events/stock.events').LowStockDetectedEvent
  | import('../domain/events/purchase-order.events').PurchaseOrderCreatedEvent
  | import('../domain/events/purchase-order.events').PurchaseOrderReceivedEvent;

/**
 * Porta de saída: publicação de eventos de domínio (in-process ou message broker)
 */
export interface IEventPublisher {
  publish(event: DomainEventPayload): void | Promise<void>;
  publishAll(events: DomainEventPayload[]): void | Promise<void>;
}
