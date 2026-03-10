import type { GetProductByIdQuery } from '../queries/product.queries';
import type { ProductReadModel } from '../../infrastructure/read-models/product.read-model';

export class GetProductByIdHandler {
  constructor(private readonly productReadModel: ProductReadModel) {}

  async execute(query: GetProductByIdQuery) {
    return this.productReadModel.getById(query.id);
  }
}
