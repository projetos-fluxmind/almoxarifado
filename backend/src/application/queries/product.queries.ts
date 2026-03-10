export interface GetProductByIdQuery {
  id: string;
}

export interface GetProductCatalogQuery {
  activeOnly?: boolean;
  categoryId?: string | null;
}
