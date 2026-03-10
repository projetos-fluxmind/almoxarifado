import { Injectable } from '@nestjs/common';
import type {
  IProductReadModel,
  ProductCatalogItemDto,
} from '../../ports/read-models/product-read-model.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductReadModel implements IProductReadModel {
  constructor(private readonly prisma: PrismaService) {}

  async getById(id: string): Promise<ProductCatalogItemDto | null> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!row) return null;
    return {
      id: row.id,
      sku: row.sku,
      name: row.name,
      description: row.description,
      categoryId: row.categoryId,
      categoryName: row.category?.name ?? null,
      unit: row.unit,
      reorderPoint: Number(row.reorderPoint),
      minStock: Number(row.minStock),
      maxStock: Number(row.maxStock),
      active: row.active,
    };
  }

  async getCatalog(query: {
    activeOnly?: boolean;
    categoryId?: string | null;
  }): Promise<ProductCatalogItemDto[]> {
    const rows = await this.prisma.product.findMany({
      where: {
        ...(query.activeOnly !== false && { active: true }),
        ...(query.categoryId && { categoryId: query.categoryId }),
      },
      include: { category: true },
      orderBy: { name: 'asc' },
    });
    return rows.map((row) => ({
      id: row.id,
      sku: row.sku,
      name: row.name,
      description: row.description,
      categoryId: row.categoryId,
      categoryName: row.category?.name ?? null,
      unit: row.unit,
      reorderPoint: Number(row.reorderPoint),
      minStock: Number(row.minStock),
      maxStock: Number(row.maxStock),
      active: row.active,
    }));
  }
}
