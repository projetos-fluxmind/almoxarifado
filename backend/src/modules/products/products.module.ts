import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { CreateProductHandler } from '../../application/handlers/create-product.handler';
import { GetProductCatalogHandler } from '../../application/handlers/get-product-catalog.handler';
import { GetProductByIdHandler } from '../../application/handlers/get-product-by-id.handler';

@Module({
  controllers: [ProductsController],
  providers: [CreateProductHandler, GetProductCatalogHandler, GetProductByIdHandler],
  exports: [CreateProductHandler, GetProductCatalogHandler, GetProductByIdHandler],
})
export class ProductsModule {}
