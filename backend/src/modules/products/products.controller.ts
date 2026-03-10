import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { CreateProductHandler } from '../../application/handlers/create-product.handler';
import { GetProductCatalogHandler } from '../../application/handlers/get-product-catalog.handler';
import { GetProductByIdHandler } from '../../application/handlers/get-product-by-id.handler';

@Controller('api/products')
export class ProductsController {
  constructor(
    private readonly createProduct: CreateProductHandler,
    private readonly getCatalog: GetProductCatalogHandler,
    private readonly getById: GetProductByIdHandler,
  ) {}

  @Post()
  async create(@Body() body: { sku: string; name: string; description?: string; categoryId?: string; categoryCode?: string; categoryName?: string; unit: string; reorderPoint?: number; minStock?: number; maxStock?: number }) {
    const result = await this.createProduct.execute({
      sku: body.sku,
      name: body.name,
      description: body.description,
      categoryId: body.categoryId,
      categoryCode: body.categoryCode,
      categoryName: body.categoryName,
      unit: body.unit ?? 'UN',
      reorderPoint: body.reorderPoint,
      minStock: body.minStock,
      maxStock: body.maxStock,
    });
    return result;
  }

  @Get()
  async list(
    @Query('activeOnly') activeOnly?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.getCatalog.execute({
      activeOnly: activeOnly !== 'false',
      categoryId: categoryId ?? undefined,
    });
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.getById.execute({ id });
  }
}
