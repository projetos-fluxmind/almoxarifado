import { Quantity } from '../../domain/value-objects/quantity.vo';
import { InventoryItem } from '../../domain/entities/inventory-item.entity';
import type { ReceivePurchaseOrderCommand } from '../commands/purchase-order.commands';
import type { PurchaseOrderRepository } from '../../infrastructure/repositories/purchase-order.repository';
import type { InventoryRepository } from '../../infrastructure/repositories/inventory.repository';
import type { ProductRepository } from '../../infrastructure/repositories/product.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';
import type { StockMovementRecorder } from '../../infrastructure/repositories/stock-movement.recorder';

export class ReceivePurchaseOrderHandler {
  constructor(
    private readonly orderRepo: PurchaseOrderRepository,
    private readonly inventoryRepo: InventoryRepository,
    private readonly productRepo: ProductRepository,
    private readonly eventPublisher: InProcessEventPublisher,
    private readonly movementRecorder: StockMovementRecorder,
  ) {}

  async execute(cmd: ReceivePurchaseOrderCommand): Promise<{ received: Array<{ lineId: string; quantity: number }> }> {
    const order = await this.orderRepo.findById(cmd.orderId);
    if (!order) throw new Error('Pedido não encontrado');
    const received: Array<{ lineId: string; quantity: number }> = [];
    for (const line of cmd.lines) {
      const qty = order.receiveLine(line.lineId, line.quantityReceived, cmd.locationId);
      if (qty > 0) {
        received.push({ lineId: line.lineId, quantity: qty });
        const lineEntity = order.lines.find((l) => l.id === line.lineId)!;
        const product = await this.productRepo.findById(lineEntity.productId);
        const unit = product?.unit ?? 'UN';
        let item = await this.inventoryRepo.findByProductAndLocation(
          lineEntity.productId,
          cmd.locationId
        );
        if (!item) {
          item = InventoryItem.create(lineEntity.productId, cmd.locationId, unit);
        }
        const movementId = crypto.randomUUID();
        item.addStock(
          Quantity.create(qty, unit),
          'Recebimento de pedido de compra',
          cmd.orderId,
          movementId
        );
        await this.movementRecorder.record({
          id: movementId,
          type: 'ENTRY',
          productId: lineEntity.productId,
          locationIdFrom: null,
          locationIdTo: cmd.locationId,
          quantity: qty,
          unit,
          reason: 'Recebimento de pedido de compra',
          reference: cmd.orderId,
          userId: cmd.userId,
        });
        await this.inventoryRepo.save(item);
        const events = item.popDomainEvents();
        await this.eventPublisher.publishAll(events);
      }
    }
    await this.orderRepo.save(order);
    const orderEvents = order.popDomainEvents();
    await this.eventPublisher.publishAll(orderEvents);
    return { received };
  }
}
