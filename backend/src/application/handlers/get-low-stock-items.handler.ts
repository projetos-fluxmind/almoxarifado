import type { GetLowStockItemsQuery } from '../queries/inventory.queries';
import type { InventoryReadModel } from '../../infrastructure/read-models/inventory.read-model';

export class GetLowStockItemsHandler {
  constructor(private readonly inventoryReadModel: InventoryReadModel) {}

  async execute(query: GetLowStockItemsQuery) {
    return this.inventoryReadModel.getLowStockItems(query.locationId);
  }
}
