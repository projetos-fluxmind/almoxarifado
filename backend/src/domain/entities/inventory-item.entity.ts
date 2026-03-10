import { Quantity } from '../value-objects/quantity.vo';
import type {
  StockAddedEvent,
  StockRemovedEvent,
  StockTransferredEvent,
  LowStockDetectedEvent,
} from '../events/stock.events';

export type StockMovementType = 'ENTRY' | 'EXIT' | 'TRANSFER' | 'ADJUSTMENT';

/**
 * Agregado: InventoryItem (raiz)
 * Responsável por manter quantidade consistente e emitir eventos de movimentação
 */
export class InventoryItem {
  private _id: string;
  private _productId: string;
  private _locationId: string;
  private _quantity: Quantity;
  private _unitCost: number;
  private _version: number;
  private _domainEvents: Array<
    StockAddedEvent | StockRemovedEvent | StockTransferredEvent | LowStockDetectedEvent
  > = [];

  private constructor(props: {
    id: string;
    productId: string;
    locationId: string;
    quantity: Quantity;
    unitCost: number;
    version: number;
  }) {
    this._id = props.id;
    this._productId = props.productId;
    this._locationId = props.locationId;
    this._quantity = props.quantity;
    this._unitCost = Math.max(0, props.unitCost);
    this._version = props.version;
  }

  static create(productId: string, locationId: string, unit: string, id?: string): InventoryItem {
    const quantity = Quantity.zero(unit);
    return new InventoryItem({
      id: id ?? crypto.randomUUID(),
      productId,
      locationId,
      quantity,
      unitCost: 0,
      version: 0,
    });
  }

  static reconstitute(props: {
    id: string;
    productId: string;
    locationId: string;
    quantity: number;
    unit: string;
    unitCost: number;
    version: number;
  }): InventoryItem {
    return new InventoryItem({
      id: props.id,
      productId: props.productId,
      locationId: props.locationId,
      quantity: Quantity.create(props.quantity, props.unit),
      unitCost: props.unitCost,
      version: props.version,
    });
  }

  get id(): string {
    return this._id;
  }
  get productId(): string {
    return this._productId;
  }
  get locationId(): string {
    return this._locationId;
  }
  get quantity(): Quantity {
    return this._quantity;
  }
  get unitCost(): number {
    return this._unitCost;
  }
  get version(): number {
    return this._version;
  }

  /**
   * Adiciona estoque e registra evento StockAdded (será publicado pelo handler).
   */
  addStock(
    qty: Quantity,
    reason: string,
    reference: string | null,
    movementId: string
  ): void {
    if (qty.value <= 0) throw new Error('Quantidade deve ser positiva');
    this._quantity = this._quantity.add(qty);
    this._version += 1;
    const event: StockAddedEvent = {
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      aggregateType: 'InventoryItem',
      eventType: 'StockAdded',
      productId: this._productId,
      locationId: this._locationId,
      quantity: qty.value,
      unit: qty.unit,
      movementId,
      reason: reason || 'Entrada',
      reference,
    };
    this._domainEvents.push(event);
  }

  /**
   * Remove estoque e registra StockRemoved. Se saldo ficar <= reorderPoint, registra LowStockDetected.
   */
  removeStock(
    qty: Quantity,
    reason: string,
    reference: string | null,
    movementId: string,
    reorderPoint: number
  ): void {
    if (qty.value <= 0) throw new Error('Quantidade deve ser positiva');
    if (this._quantity.lessThan(qty)) throw new Error('Quantidade insuficiente em estoque');
    this._quantity = this._quantity.subtract(qty);
    this._version += 1;
    const removedEvent: StockRemovedEvent = {
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      aggregateType: 'InventoryItem',
      eventType: 'StockRemoved',
      productId: this._productId,
      locationId: this._locationId,
      quantity: qty.value,
      unit: qty.unit,
      movementId,
      reason: reason || 'Saída',
      reference,
    };
    this._domainEvents.push(removedEvent);
    if (reorderPoint > 0 && this._quantity.value <= reorderPoint) {
      const lowEvent: LowStockDetectedEvent = {
        eventId: crypto.randomUUID(),
        occurredAt: new Date(),
        aggregateType: 'InventoryItem',
        eventType: 'LowStockDetected',
        productId: this._productId,
        locationId: this._locationId,
        currentQuantity: this._quantity.value,
        reorderPoint,
      };
      this._domainEvents.push(lowEvent);
    }
  }

  /**
   * Transferência: este agregado é a origem; destino receberá AddStock no handler.
   */
  transferOut(
    qty: Quantity,
    toLocationId: string,
    movementId: string,
    reference: string | null
  ): void {
    if (qty.value <= 0) throw new Error('Quantidade deve ser positiva');
    if (this._quantity.lessThan(qty)) throw new Error('Quantidade insuficiente para transferência');
    this._quantity = this._quantity.subtract(qty);
    this._version += 1;
    const event: StockTransferredEvent = {
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      aggregateType: 'InventoryItem',
      eventType: 'StockTransferred',
      productId: this._productId,
      fromLocationId: this._locationId,
      toLocationId,
      quantity: qty.value,
      unit: qty.unit,
      movementId,
      reference,
    };
    this._domainEvents.push(event);
  }

  popDomainEvents(): Array<
    StockAddedEvent | StockRemovedEvent | StockTransferredEvent | LowStockDetectedEvent
  > {
    const events = [...this._domainEvents];
    this._domainEvents.length = 0;
    return events;
  }

  setUnitCost(cost: number): void {
    this._unitCost = Math.max(0, cost);
  }
}
