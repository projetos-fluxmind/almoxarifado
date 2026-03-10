import { createDomainEvent } from './domain-event';

export interface PurchaseOrderLinePayload {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrderCreatedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'PurchaseOrderCreated';
  orderId: string;
  supplierId: string;
  number: string;
  lines: PurchaseOrderLinePayload[];
}

export interface PurchaseOrderReceivedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'PurchaseOrderReceived';
  orderId: string;
  lineId: string;
  productId: string;
  locationId: string;
  quantityReceived: number;
}

export function purchaseOrderCreated(
  orderId: string,
  supplierId: string,
  number: string,
  lines: PurchaseOrderLinePayload[]
): PurchaseOrderCreatedEvent {
  return createDomainEvent('PurchaseOrder', 'PurchaseOrderCreated', {
    orderId,
    supplierId,
    number,
    lines,
  }) as unknown as PurchaseOrderCreatedEvent;
}

export function purchaseOrderReceived(
  orderId: string,
  lineId: string,
  productId: string,
  locationId: string,
  quantityReceived: number
): PurchaseOrderReceivedEvent {
  return createDomainEvent('PurchaseOrder', 'PurchaseOrderReceived', {
    orderId,
    lineId,
    productId,
    locationId,
    quantityReceived,
  }) as unknown as PurchaseOrderReceivedEvent;
}
