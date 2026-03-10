import { Product } from '../../domain/entities/product.entity';

export interface IProductRepository {
  save(product: Product): Promise<void>;
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findAll(activeOnly?: boolean): Promise<Product[]>;
}
