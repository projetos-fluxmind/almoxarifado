export interface ProductCatalogItemDto {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  categoryName: string | null;
  unit: string;
  reorderPoint: number;
  minStock: number;
  maxStock: number;
  active: boolean;
}

export interface IProductReadModel {
  getById(id: string): Promise<ProductCatalogItemDto | null>;
  getCatalog(query: {
    activeOnly?: boolean;
    categoryId?: string | null;
  }): Promise<ProductCatalogItemDto[]>;
}
