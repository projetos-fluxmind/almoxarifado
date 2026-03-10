import { Injectable } from '@nestjs/common';
import type {
  IInventoryReadModel,
  InventoryLevelDto,
  LowStockItemDto,
  MovementHistoryItemDto,
} from '../../ports/read-models/inventory-read-model.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryReadModel implements IInventoryReadModel {
  constructor(private readonly prisma: PrismaService) {}

  async getLevels(query: {
    locationId?: string | null;
    productId?: string | null;
  }): Promise<InventoryLevelDto[]> {
    const items = await this.prisma.inventoryItem.findMany({
      where: {
        ...(query.locationId && { locationId: query.locationId }),
        ...(query.productId && { productId: query.productId }),
      },
      include: {
        product: true,
        location: true,
      },
      orderBy: [{ product: { name: 'asc' } }, { location: { code: 'asc' } }],
    });
    return items.map((i) => ({
      productId: i.productId,
      locationId: i.locationId,
      productName: i.product.name,
      productSku: i.product.sku,
      locationCode: i.location.code,
      quantity: Number(i.quantity),
      unit: i.product.unit,
      unitCost: Number(i.unitCost),
      lastMovementAt: null as Date | null,
    }));
  }

  async getLowStockItems(locationId?: string | null): Promise<LowStockItemDto[]> {
    const levels = await this.getLevels({ locationId });
    const low: LowStockItemDto[] = [];
    for (const l of levels) {
      const product = await this.prisma.product.findUnique({
        where: { id: l.productId },
      });
      if (!product || product.reorderPoint === null) continue;
      const reorder = Number(product.reorderPoint);
      const min = Number(product.minStock);
      if (l.quantity <= reorder) {
        low.push({ ...l, reorderPoint: reorder, minStock: min });
      }
    }
    return low.sort((a, b) => a.quantity - b.quantity);
  }

  async getMovementHistory(query: {
    productId?: string | null;
    locationId?: string | null;
    fromDate?: string;
    toDate?: string;
    limit?: number;
  }): Promise<MovementHistoryItemDto[]> {
    const where: Record<string, unknown> = {};
    if (query.productId) where.productId = query.productId;
    if (query.locationId) {
      where.OR = [
        { locationIdFrom: query.locationId },
        { locationIdTo: query.locationId },
      ];
    }
    if (query.fromDate || query.toDate) {
      where.createdAt = {};
      if (query.fromDate) (where.createdAt as Record<string, Date>).gte = new Date(query.fromDate);
      if (query.toDate) (where.createdAt as Record<string, Date>).lte = new Date(query.toDate);
    }
    const movements = await this.prisma.stockMovement.findMany({
      where,
      include: { product: true },
      orderBy: { createdAt: 'desc' },
      take: query.limit ?? 100,
    });
    return movements.map((m) => ({
      id: m.id,
      type: m.type,
      productId: m.productId,
      productSku: m.product.sku,
      locationIdFrom: m.locationIdFrom,
      locationIdTo: m.locationIdTo,
      quantity: Number(m.quantity),
      unit: m.unit,
      reason: m.reason,
      reference: m.reference,
      createdAt: m.createdAt,
    }));
  }
}
