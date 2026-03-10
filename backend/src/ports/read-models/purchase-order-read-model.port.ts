export interface PurchaseOrderLineDto {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  quantityReceived: number;
}

export interface PurchaseOrderDto {
  id: string;
  number: string;
  supplierId: string;
  supplierName: string;
  status: string;
  orderedAt: Date;
  expectedAt: Date | null;
  lines: PurchaseOrderLineDto[];
}

export interface IPurchaseOrderReadModel {
  getById(id: string): Promise<PurchaseOrderDto | null>;
  getOrders(status?: string | null): Promise<PurchaseOrderDto[]>;
}
