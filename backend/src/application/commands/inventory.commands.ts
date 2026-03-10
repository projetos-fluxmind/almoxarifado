export interface AddStockCommand {
  productId: string;
  locationId: string;
  quantity: number;
  unit: string;
  reason?: string;
  reference?: string | null;
  userId?: string | null;
}

export interface RemoveStockCommand {
  productId: string;
  locationId: string;
  quantity: number;
  reason?: string;
  reference?: string | null;
  userId?: string | null;
}

export interface TransferStockCommand {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reference?: string | null;
  userId?: string | null;
}
