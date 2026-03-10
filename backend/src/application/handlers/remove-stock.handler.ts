import { Quantity } from '../../domain/value-objects/quantity.vo';
import type { RemoveStockCommand } from '../commands/inventory.commands';
import type { InventoryRepository } from '../../infrastructure/repositories/inventory.repository';
import type { ProductRepository } from '../../infrastructure/repositories/product.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';
import type { StockMovementRecorder } from '../../infrastructure/repositories/stock-movement.recorder';

export class RemoveStockHandler {
  constructor(
    private readonly inventoryRepo: InventoryRepository,
    private readonly productRepo: ProductRepository,
    private readonly eventPublisher: InProcessEventPublisher,
    private readonly movementRecorder: StockMovementRecorder,
  ) {}

  async execute(cmd: RemoveStockCommand): Promise<{ movementId: string }> {
    const movementId = crypto.randomUUID();
    const item = await this.inventoryRepo.findByProductAndLocation(cmd.productId, cmd.locationId);
    if (!item) throw new Error('Item de estoque não encontrado');
    const product = await this.productRepo.findById(cmd.productId);
    const reorderPoint = product ? product.reorderPoint : 0;
    const qty = Quantity.create(cmd.quantity, item.quantity.unit);
    item.removeStock(
      qty,
      cmd.reason ?? 'Saída',
      cmd.reference ?? null,
      movementId,
      reorderPoint
    );
    await this.movementRecorder.record({
      id: movementId,
      type: 'EXIT',
      productId: cmd.productId,
      locationIdFrom: cmd.locationId,
      locationIdTo: null,
      quantity: cmd.quantity,
      unit: item.quantity.unit,
      reason: cmd.reason ?? 'Saída',
      reference: cmd.reference ?? null,
      userId: cmd.userId,
    });
    await this.inventoryRepo.save(item);
    const events = item.popDomainEvents();
    await this.eventPublisher.publishAll(events);
    return { movementId };
  }
}
