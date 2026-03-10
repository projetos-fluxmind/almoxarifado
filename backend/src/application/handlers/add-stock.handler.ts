import { v4 as uuidv4 } from 'uuid';
import { Quantity } from '../../domain/value-objects/quantity.vo';
import { InventoryItem } from '../../domain/entities/inventory-item.entity';
import type { AddStockCommand } from '../commands/inventory.commands';
import type { InventoryRepository } from '../../infrastructure/repositories/inventory.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';
import type { StockMovementRecorder } from '../../infrastructure/repositories/stock-movement.recorder';

export class AddStockHandler {
  constructor(
    private readonly inventoryRepo: InventoryRepository,
    private readonly eventPublisher: InProcessEventPublisher,
    private readonly movementRecorder: StockMovementRecorder,
  ) {}

  async execute(cmd: AddStockCommand): Promise<{ movementId: string }> {
    const movementId = uuidv4();
    let item = await this.inventoryRepo.findByProductAndLocation(cmd.productId, cmd.locationId);
    if (!item) {
      item = InventoryItem.create(cmd.productId, cmd.locationId, cmd.unit);
    }
    const qty = Quantity.create(cmd.quantity, cmd.unit);
    item.addStock(qty, cmd.reason ?? 'Entrada', cmd.reference ?? null, movementId);
    await this.movementRecorder.record({
      id: movementId,
      type: 'ENTRY',
      productId: cmd.productId,
      locationIdFrom: null,
      locationIdTo: cmd.locationId,
      quantity: cmd.quantity,
      unit: cmd.unit,
      reason: cmd.reason ?? 'Entrada',
      reference: cmd.reference ?? null,
      userId: cmd.userId,
    });
    await this.inventoryRepo.save(item);
    const events = item.popDomainEvents();
    await this.eventPublisher.publishAll(events);
    return { movementId };
  }
}
