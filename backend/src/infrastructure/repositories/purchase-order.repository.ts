import { Injectable } from '@nestjs/common';
import { PurchaseOrder } from '../../domain/entities/purchase-order.entity';
import type { IPurchaseOrderRepository } from '../../ports/repositories/purchase-order.repository.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PurchaseOrderRepository implements IPurchaseOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(order: PurchaseOrder): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.purchaseOrder.upsert({
        where: { id: order.id },
        create: {
          id: order.id,
          number: order.number,
          supplierId: order.supplierId,
          status: order.status,
          orderedAt: order.orderedAt,
          expectedAt: order.expectedAt,
        },
        update: {
          status: order.status,
          expectedAt: order.expectedAt,
          updatedAt: new Date(),
        },
      });
      for (const line of order.lines) {
        await tx.purchaseOrderLine.upsert({
          where: { id: line.id },
          create: {
            id: line.id,
            purchaseOrderId: order.id,
            productId: line.productId,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            quantityReceived: line.quantityReceived,
          },
          update: {
            quantityReceived: line.quantityReceived,
            updatedAt: new Date(),
          },
        });
      }
    });
  }

  async findById(id: string): Promise<PurchaseOrder | null> {
    const row = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: { lines: { include: { product: true } } },
    });
    if (!row) return null;
    return PurchaseOrder.reconstitute({
      id: row.id,
      number: row.number,
      supplierId: row.supplierId,
      status: row.status as PurchaseOrder['status'],
      orderedAt: row.orderedAt,
      expectedAt: row.expectedAt,
      lines: row.lines.map((l) => ({
        id: l.id,
        productId: l.productId,
        quantity: Number(l.quantity),
        unitPrice: Number(l.unitPrice),
        quantityReceived: Number(l.quantityReceived),
      })),
    });
  }

  async findByNumber(number: string): Promise<PurchaseOrder | null> {
    const row = await this.prisma.purchaseOrder.findUnique({
      where: { number },
      include: { lines: true },
    });
    if (!row) return null;
    return PurchaseOrder.reconstitute({
      id: row.id,
      number: row.number,
      supplierId: row.supplierId,
      status: row.status as PurchaseOrder['status'],
      orderedAt: row.orderedAt,
      expectedAt: row.expectedAt,
      lines: row.lines.map((l) => ({
        id: l.id,
        productId: l.productId,
        quantity: Number(l.quantity),
        unitPrice: Number(l.unitPrice),
        quantityReceived: Number(l.quantityReceived),
      })),
    });
  }

  async findAll(status?: string): Promise<PurchaseOrder[]> {
    const rows = await this.prisma.purchaseOrder.findMany({
      where: status ? { status } : undefined,
      include: { lines: true },
      orderBy: { orderedAt: 'desc' },
    });
    return rows.map((row) =>
      PurchaseOrder.reconstitute({
        id: row.id,
        number: row.number,
        supplierId: row.supplierId,
        status: row.status as PurchaseOrder['status'],
        orderedAt: row.orderedAt,
        expectedAt: row.expectedAt,
        lines: row.lines.map((l) => ({
          id: l.id,
          productId: l.productId,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
          quantityReceived: Number(l.quantityReceived),
        })),
      })
    );
  }
}
