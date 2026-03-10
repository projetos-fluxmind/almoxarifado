import { Injectable } from '@nestjs/common';
import type {
  IPurchaseOrderReadModel,
  PurchaseOrderDto,
  PurchaseOrderLineDto,
} from '../../ports/read-models/purchase-order-read-model.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PurchaseOrderReadModel implements IPurchaseOrderReadModel {
  constructor(private readonly prisma: PrismaService) {}

  async getById(id: string): Promise<PurchaseOrderDto | null> {
    const row = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        lines: { include: { product: true } },
      },
    });
    if (!row) return null;
    return this.toDto(row);
  }

  async getOrders(status?: string | null): Promise<PurchaseOrderDto[]> {
    const rows = await this.prisma.purchaseOrder.findMany({
      where: status ? { status } : undefined,
      include: {
        supplier: true,
        lines: { include: { product: true } },
      },
      orderBy: { orderedAt: 'desc' },
    });
    return rows.map((r) => this.toDto(r));
  }

  private toDto(row: {
    id: string;
    number: string;
    supplierId: string;
    status: string;
    orderedAt: Date;
    expectedAt: Date | null;
    supplier: { name: string };
    lines: Array<{
      id: string;
      productId: string;
      quantity: unknown;
      unitPrice: unknown;
      quantityReceived: unknown;
      product: { sku: string; name: string };
    }>;
  }): PurchaseOrderDto {
    return {
      id: row.id,
      number: row.number,
      supplierId: row.supplierId,
      supplierName: row.supplier.name,
      status: row.status,
      orderedAt: row.orderedAt,
      expectedAt: row.expectedAt,
      lines: row.lines.map(
        (l): PurchaseOrderLineDto => ({
          id: l.id,
          productId: l.productId,
          productSku: l.product.sku,
          productName: l.product.name,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
          quantityReceived: Number(l.quantityReceived),
        })
      ),
    };
  }
}
