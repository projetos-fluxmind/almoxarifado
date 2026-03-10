export interface InventoryLevelDto {
  productId: string;
  locationId: string;
  productName: string;
  productSku: string;
  locationCode: string;
  quantity: number;
  unit: string;
  unitCost: number;
  lastMovementAt: Date | null;
}

export interface LowStockItemDto extends InventoryLevelDto {
  reorderPoint: number;
  minStock: number;
}

export interface MovementHistoryItemDto {
  id: string;
  type: string;
  productId: string;
  productSku: string;
  locationIdFrom: string | null;
  locationIdTo: string | null;
  quantity: number;
  unit: string;
  reason: string;
  reference: string | null;
  createdAt: Date;
}

export interface IInventoryReadModel {
  getLevels(query: {
    locationId?: string | null;
    productId?: string | null;
  }): Promise<InventoryLevelDto[]>;
  getLowStockItems(locationId?: string | null): Promise<LowStockItemDto[]>;
  getMovementHistory(query: {
    productId?: string | null;
    locationId?: string | null;
    fromDate?: string;
    toDate?: string;
    limit?: number;
  }): Promise<MovementHistoryItemDto[]>;
}
