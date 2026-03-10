import { Injectable } from '@nestjs/common';
import { Product } from '../../domain/entities/product.entity';
import type { IProductRepository } from '../../ports/repositories/product.repository.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(product: Product): Promise<void> {
    await this.prisma.product.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        sku: product.sku.value,
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        unit: product.unit,
        reorderPoint: product.reorderPoint,
        minStock: product.minStock,
        maxStock: product.maxStock,
        active: product.active,
      },
      update: {
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        unit: product.unit,
        reorderPoint: product.reorderPoint,
        minStock: product.minStock,
        maxStock: product.maxStock,
        active: product.active,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<Product | null> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!row) return null;
    return Product.reconstitute({
      id: row.id,
      sku: row.sku,
      name: row.name,
      description: row.description,
      categoryCode: row.category?.code,
      categoryName: row.category?.name,
      categoryId: row.categoryId,
      unit: row.unit,
      reorderPoint: Number(row.reorderPoint),
      minStock: Number(row.minStock),
      maxStock: Number(row.maxStock),
      active: row.active,
    });
  }

  async findBySku(sku: string): Promise<Product | null> {
    const row = await this.prisma.product.findUnique({
      where: { sku: sku.toUpperCase() },
      include: { category: true },
    });
    if (!row) return null;
    return Product.reconstitute({
      id: row.id,
      sku: row.sku,
      name: row.name,
      description: row.description,
      categoryCode: row.category?.code,
      categoryName: row.category?.name,
      categoryId: row.categoryId,
      unit: row.unit,
      reorderPoint: Number(row.reorderPoint),
      minStock: Number(row.minStock),
      maxStock: Number(row.maxStock),
      active: row.active,
    });
  }

  async findAll(activeOnly = true): Promise<Product[]> {
    const rows = await this.prisma.product.findMany({
      where: activeOnly ? { active: true } : undefined,
      include: { category: true },
    });
    return rows.map((row) =>
      Product.reconstitute({
        id: row.id,
        sku: row.sku,
        name: row.name,
        description: row.description,
        categoryCode: row.category?.code,
        categoryName: row.category?.name,
        categoryId: row.categoryId,
        unit: row.unit,
        reorderPoint: Number(row.reorderPoint),
        minStock: Number(row.minStock),
        maxStock: Number(row.maxStock),
        active: row.active,
      })
    );
  }
}
