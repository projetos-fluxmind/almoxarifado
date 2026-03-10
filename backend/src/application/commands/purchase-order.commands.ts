export interface CreatePurchaseOrderCommand {
  number: string;
  supplierId: string;
  lines: Array<{ productId: string; quantity: number; unitPrice: number }>;
  expectedAt?: string | null; // ISO date
}

export interface ReceivePurchaseOrderCommand {
  orderId: string;
  locationId: string;
  lines: Array<{ lineId: string; quantityReceived: number }>;
  userId?: string | null;
}
