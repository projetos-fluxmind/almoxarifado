import { createDomainEvent } from './domain-event';

export interface ProductCreatedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'ProductCreated';
  productId: string;
  sku: string;
  name: string;
  categoryId: string | null;
}

export function productCreated(
  productId: string,
  sku: string,
  name: string,
  categoryId: string | null
): ProductCreatedEvent {
  return createDomainEvent('Product', 'ProductCreated', {
    productId,
    sku,
    name,
    categoryId,
  }) as unknown as ProductCreatedEvent;
}
