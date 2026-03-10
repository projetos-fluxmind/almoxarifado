import { Injectable } from '@nestjs/common';
import { InventoryItem } from '../../domain/entities/inventory-item.entity';
import type { IInventoryRepository } from '../../ports/repositories/inventory.repository.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryRepository implements IInventoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(item: InventoryItem): Promise<void> {
    await this.prisma.inventoryItem.upsert({
      where: {
        productId_locationId: {
          productId: item.productId,
          locationId: item.locationId,
        },
      },
      create: {
        id: item.id,
        productId: item.productId,
        locationId: item.locationId,
        quantity: item.quantity.value,
        unitCost: item.unitCost,
        version: item.version,
      },
      update: {
        quantity: item.quantity.value,
        unitCost: item.unitCost,
        version: item.version,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<InventoryItem | null> {
    const row = await this.prisma.inventoryItem.findUnique({
      where: { id },
      include: { product: true },
    });
    if (!row) return null;
    return InventoryItem.reconstitute({
      id: row.id,
      productId: row.productId,
      locationId: row.locationId,
      quantity: Number(row.quantity),
      unit: row.product.unit,
      unitCost: Number(row.unitCost),
      version: row.version,
    });
  }

  async findByProductAndLocation(
    productId: string,
    locationId: string
  ): Promise<InventoryItem | null> {
    const row = await this.prisma.inventoryItem.findUnique({
      where: {
        productId_locationId: { productId, locationId },
      },
      include: { product: true },
    });
    if (!row) return null;
    return InventoryItem.reconstitute({
      id: row.id,
      productId: row.productId,
      locationId: row.locationId,
      quantity: Number(row.quantity),
      unit: row.product.unit,
      unitCost: Number(row.unitCost),
      version: row.version,
    });
  }
}
