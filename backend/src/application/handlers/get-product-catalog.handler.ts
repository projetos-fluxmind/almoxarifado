import type { GetProductCatalogQuery } from '../queries/product.queries';
import type { ProductReadModel } from '../../infrastructure/read-models/product.read-model';

export class GetProductCatalogHandler {
  constructor(private readonly productReadModel: ProductReadModel) {}

  async execute(query: GetProductCatalogQuery) {
    return this.productReadModel.getCatalog({
      activeOnly: query.activeOnly,
      categoryId: query.categoryId,
    });
  }
}
