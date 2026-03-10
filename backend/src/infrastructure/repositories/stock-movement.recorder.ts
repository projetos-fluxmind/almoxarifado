import { Injectable } from '@nestjs/common';
import type { IStockMovementRecorder, RecordMovementParams } from '../../ports/stock-movement.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StockMovementRecorder implements IStockMovementRecorder {
  constructor(private readonly prisma: PrismaService) {}

  async record(params: RecordMovementParams): Promise<void> {
    await this.prisma.stockMovement.create({
      data: {
        id: params.id,
        type: params.type,
        productId: params.productId,
        locationIdFrom: params.locationIdFrom,
        locationIdTo: params.locationIdTo,
        quantity: params.quantity,
        unit: params.unit,
        reason: params.reason,
        reference: params.reference,
        userId: params.userId,
      },
    });
  }
}
