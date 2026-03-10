export interface GetInventoryLevelsQuery {
  locationId?: string | null;
  productId?: string | null;
}

export interface GetLowStockItemsQuery {
  locationId?: string | null;
}

export interface GetStockHistoryQuery {
  productId?: string | null;
  locationId?: string | null;
  fromDate?: string; // ISO
  toDate?: string;
  limit?: number;
}
