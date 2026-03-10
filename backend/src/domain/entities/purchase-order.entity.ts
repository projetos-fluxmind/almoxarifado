import { PurchaseOrderLine } from './purchase-order-line.entity';
import type { PurchaseOrderCreatedEvent, PurchaseOrderReceivedEvent } from '../events/purchase-order.events';

export type PurchaseOrderStatus = 'DRAFT' | 'SENT' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';

/**
 * Agregado: PurchaseOrder (raiz)
 * Responsável por linhas e ciclo de vida do pedido
 */
export class PurchaseOrder {
  private _id: string;
  private _number: string;
  private _supplierId: string;
  private _status: PurchaseOrderStatus;
  private _orderedAt: Date;
  private _expectedAt: Date | null;
  private _lines: PurchaseOrderLine[];
  private _domainEvents: Array<PurchaseOrderCreatedEvent | PurchaseOrderReceivedEvent> = [];

  private constructor(props: {
    id: string;
    number: string;
    supplierId: string;
    status: PurchaseOrderStatus;
    orderedAt: Date;
    expectedAt: Date | null;
    lines: PurchaseOrderLine[];
  }) {
    this._id = props.id;
    this._number = props.number;
    this._supplierId = props.supplierId;
    this._status = props.status;
    this._orderedAt = props.orderedAt;
    this._expectedAt = props.expectedAt;
    this._lines = props.lines;
  }

  static create(props: {
    id: string;
    number: string;
    supplierId: string;
    lines: Array< { productId: string; quantity: number; unitPrice: number } >;
    expectedAt?: Date | null;
  }): PurchaseOrder {
    if (!props.number?.trim()) throw new Error('Número do pedido é obrigatório');
    if (!props.lines?.length) throw new Error('Pedido deve ter ao menos uma linha');
    const lineEntities = props.lines.map((l, i) =>
      PurchaseOrderLine.create({
        id: `${props.id}-line-${i}`,
        productId: l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })
    );
    const order = new PurchaseOrder({
      id: props.id,
      number: props.number.trim(),
      supplierId: props.supplierId,
      status: 'SENT',
      orderedAt: new Date(),
      expectedAt: props.expectedAt ?? null,
      lines: lineEntities,
    });
    const event: PurchaseOrderCreatedEvent = {
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      aggregateType: 'PurchaseOrder',
      eventType: 'PurchaseOrderCreated',
      orderId: order._id,
      supplierId: order._supplierId,
      number: order._number,
      lines: lineEntities.map((l) => ({
        productId: l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
    };
    order._domainEvents.push(event);
    return order;
  }

  static reconstitute(props: {
    id: string;
    number: string;
    supplierId: string;
    status: PurchaseOrderStatus;
    orderedAt: Date;
    expectedAt: Date | null;
    lines: Array<{
      id: string;
      productId: string;
      quantity: number;
      unitPrice: number;
      quantityReceived: number;
    }>;
  }): PurchaseOrder {
    const lines = props.lines.map((l) =>
      PurchaseOrderLine.reconstitute({
        id: l.id,
        productId: l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        quantityReceived: l.quantityReceived,
      })
    );
    return new PurchaseOrder({
      id: props.id,
      number: props.number,
      supplierId: props.supplierId,
      status: props.status,
      orderedAt: props.orderedAt,
      expectedAt: props.expectedAt,
      lines,
    });
  }

  get id(): string {
    return this._id;
  }
  get number(): string {
    return this._number;
  }
  get supplierId(): string {
    return this._supplierId;
  }
  get status(): PurchaseOrderStatus {
    return this._status;
  }
  get orderedAt(): Date {
    return this._orderedAt;
  }
  get expectedAt(): Date | null {
    return this._expectedAt;
  }
  get lines(): PurchaseOrderLine[] {
    return this._lines;
  }

  /**
   * Registra recebimento em uma linha. Retorna quantidade efetivamente recebida.
   * Publica PurchaseOrderReceived (handler fará AddStock e publicará eventos).
   */
  receiveLine(lineId: string, quantity: number, locationId: string): number {
    if (this._status === 'CANCELLED') throw new Error('Pedido cancelado');
    const line = this._lines.find((l) => l.id === lineId);
    if (!line) throw new Error('Linha não encontrada');
    const received = line.receive(quantity);
    if (received <= 0) return 0;
    const event: PurchaseOrderReceivedEvent = {
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      aggregateType: 'PurchaseOrder',
      eventType: 'PurchaseOrderReceived',
      orderId: this._id,
      lineId: line.id,
      productId: line.productId,
      locationId,
      quantityReceived: received,
    };
    this._domainEvents.push(event);
    const allReceived = this._lines.every((l) => l.quantityReceived >= l.quantity);
    if (allReceived) this._status = 'RECEIVED';
    else this._status = 'PARTIALLY_RECEIVED';
    return received;
  }

  popDomainEvents(): Array<PurchaseOrderCreatedEvent | PurchaseOrderReceivedEvent> {
    const events = [...this._domainEvents];
    this._domainEvents.length = 0;
    return events;
  }
}
