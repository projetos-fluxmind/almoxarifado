export interface CreateProductCommand {
  sku: string;
  name: string;
  description?: string | null;
  categoryId?: string | null;
  categoryCode?: string;
  categoryName?: string;
  unit: string;
  reorderPoint?: number;
  minStock?: number;
  maxStock?: number;
}

export interface UpdateProductCommand {
  id: string;
  name?: string;
  description?: string | null;
  categoryId?: string | null;
  reorderPoint?: number;
  minStock?: number;
  maxStock?: number;
  active?: boolean;
}
