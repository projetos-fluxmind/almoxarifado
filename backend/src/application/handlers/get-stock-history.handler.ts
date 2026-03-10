import type { GetStockHistoryQuery } from '../queries/inventory.queries';
import type { InventoryReadModel } from '../../infrastructure/read-models/inventory.read-model';

export class GetStockHistoryHandler {
  constructor(private readonly inventoryReadModel: InventoryReadModel) {}

  async execute(query: GetStockHistoryQuery) {
    return this.inventoryReadModel.getMovementHistory({
      productId: query.productId,
      locationId: query.locationId,
      fromDate: query.fromDate,
      toDate: query.toDate,
      limit: query.limit ?? 100,
    });
  }
}
