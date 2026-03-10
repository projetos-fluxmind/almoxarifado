import { Quantity } from '../../domain/value-objects/quantity.vo';
import { InventoryItem } from '../../domain/entities/inventory-item.entity';
import type { TransferStockCommand } from '../commands/inventory.commands';
import type { InventoryRepository } from '../../infrastructure/repositories/inventory.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';
import type { StockMovementRecorder } from '../../infrastructure/repositories/stock-movement.recorder';

export class TransferStockHandler {
  constructor(
    private readonly inventoryRepo: InventoryRepository,
    private readonly eventPublisher: InProcessEventPublisher,
    private readonly movementRecorder: StockMovementRecorder,
  ) {}

  async execute(cmd: TransferStockCommand): Promise<{ movementId: string }> {
    const movementId = crypto.randomUUID();
    const sourceItem = await this.inventoryRepo.findByProductAndLocation(
      cmd.productId,
      cmd.fromLocationId
    );
    if (!sourceItem) throw new Error('Item de origem não encontrado');
    const qty = Quantity.create(cmd.quantity, sourceItem.quantity.unit);
    sourceItem.transferOut(
      qty,
      cmd.toLocationId,
      movementId,
      cmd.reference ?? null
    );
    await this.movementRecorder.record({
      id: movementId,
      type: 'TRANSFER',
      productId: cmd.productId,
      locationIdFrom: cmd.fromLocationId,
      locationIdTo: cmd.toLocationId,
      quantity: cmd.quantity,
      unit: sourceItem.quantity.unit,
      reason: 'Transferência',
      reference: cmd.reference ?? null,
      userId: cmd.userId,
    });
    await this.inventoryRepo.save(sourceItem);
    let destItem = await this.inventoryRepo.findByProductAndLocation(
      cmd.productId,
      cmd.toLocationId
    );
    if (!destItem) {
      destItem = InventoryItem.create(
        cmd.productId,
        cmd.toLocationId,
        sourceItem.quantity.unit,
        undefined
      );
    }
    destItem.addStock(
      qty,
      'Transferência (destino)',
      cmd.reference ?? null,
      movementId
    );
    await this.inventoryRepo.save(destItem);
    const sourceEvents = sourceItem.popDomainEvents();
    const destEvents = destItem.popDomainEvents();
    await this.eventPublisher.publishAll([...sourceEvents, ...destEvents]);
    return { movementId };
  }
}
