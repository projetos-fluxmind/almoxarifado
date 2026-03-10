import { v4 as uuidv4 } from 'uuid';
import { PurchaseOrder } from '../../domain/entities/purchase-order.entity';
import type { CreatePurchaseOrderCommand } from '../commands/purchase-order.commands';
import type { PurchaseOrderRepository } from '../../infrastructure/repositories/purchase-order.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';

export class CreatePurchaseOrderHandler {
  constructor(
    private readonly orderRepo: PurchaseOrderRepository,
    private readonly eventPublisher: InProcessEventPublisher,
  ) {}

  async execute(cmd: CreatePurchaseOrderCommand): Promise<{ id: string }> {
    const existing = await this.orderRepo.findByNumber(cmd.number);
    if (existing) throw new Error(`Pedido com número ${cmd.number} já existe`);
    const id = uuidv4();
    const lines = cmd.lines.map((l, i) => ({
      productId: l.productId,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
    }));
    const order = PurchaseOrder.create({
      id,
      number: cmd.number,
      supplierId: cmd.supplierId,
      lines,
      expectedAt: cmd.expectedAt ? new Date(cmd.expectedAt) : null,
    });
    await this.orderRepo.save(order);
    const events = order.popDomainEvents();
    await this.eventPublisher.publishAll(events);
    return { id };
  }
}
