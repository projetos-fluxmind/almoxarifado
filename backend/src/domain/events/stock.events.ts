import { createDomainEvent } from './domain-event';

export interface StockAddedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'StockAdded';
  productId: string;
  locationId: string;
  quantity: number;
  unit: string;
  movementId: string;
  reason: string;
  reference: string | null;
}

export interface StockRemovedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'StockRemoved';
  productId: string;
  locationId: string;
  quantity: number;
  unit: string;
  movementId: string;
  reason: string;
  reference: string | null;
}

export interface StockTransferredEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'StockTransferred';
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  unit: string;
  movementId: string;
  reference: string | null;
}

export interface LowStockDetectedEvent {
  eventId: string;
  occurredAt: Date;
  aggregateType: string;
  eventType: 'LowStockDetected';
  productId: string;
  locationId: string;
  currentQuantity: number;
  reorderPoint: number;
}

export function stockAdded(
  productId: string,
  locationId: string,
  quantity: number,
  unit: string,
  movementId: string,
  reason: string,
  reference: string | null
): StockAddedEvent {
  return createDomainEvent('InventoryItem', 'StockAdded', {
    productId,
    locationId,
    quantity,
    unit,
    movementId,
    reason,
    reference,
  }) as unknown as StockAddedEvent;
}

export function stockRemoved(
  productId: string,
  locationId: string,
  quantity: number,
  unit: string,
  movementId: string,
  reason: string,
  reference: string | null
): StockRemovedEvent {
  return createDomainEvent('InventoryItem', 'StockRemoved', {
    productId,
    locationId,
    quantity,
    unit,
    movementId,
    reason,
    reference,
  }) as unknown as StockRemovedEvent;
}

export function stockTransferred(
  productId: string,
  fromLocationId: string,
  toLocationId: string,
  quantity: number,
  unit: string,
  movementId: string,
  reference: string | null
): StockTransferredEvent {
  return createDomainEvent('InventoryItem', 'StockTransferred', {
    productId,
    fromLocationId,
    toLocationId,
    quantity,
    unit,
    movementId,
    reference,
  }) as unknown as StockTransferredEvent;
}

export function lowStockDetected(
  productId: string,
  locationId: string,
  currentQuantity: number,
  reorderPoint: number
): LowStockDetectedEvent {
  return createDomainEvent('InventoryItem', 'LowStockDetected', {
    productId,
    locationId,
    currentQuantity,
    reorderPoint,
  }) as unknown as LowStockDetectedEvent;
}
