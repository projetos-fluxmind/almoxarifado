/**
 * Linha do pedido de compra (entidade interna do agregado PurchaseOrder)
 */
export class PurchaseOrderLine {
  private _id: string;
  private _productId: string;
  private _quantity: number;
  private _unitPrice: number;
  private _quantityReceived: number;

  private constructor(props: {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    quantityReceived: number;
  }) {
    this._id = props.id;
    this._productId = props.productId;
    this._quantity = Math.max(0, props.quantity);
    this._unitPrice = Math.max(0, props.unitPrice);
    this._quantityReceived = Math.max(0, props.quantityReceived);
  }

  static create(props: {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
  }): PurchaseOrderLine {
    return new PurchaseOrderLine({
      ...props,
      quantityReceived: 0,
    });
  }

  static reconstitute(props: {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    quantityReceived: number;
  }): PurchaseOrderLine {
    return new PurchaseOrderLine(props);
  }

  get id(): string {
    return this._id;
  }
  get productId(): string {
    return this._productId;
  }
  get quantity(): number {
    return this._quantity;
  }
  get unitPrice(): number {
    return this._unitPrice;
  }
  get quantityReceived(): number {
    return this._quantityReceived;
  }

  get pendingQuantity(): number {
    return Math.max(0, this._quantity - this._quantityReceived);
  }

  receive(quantity: number): number {
    const toReceive = Math.min(quantity, this.pendingQuantity);
    this._quantityReceived += toReceive;
    return toReceive;
  }
}
