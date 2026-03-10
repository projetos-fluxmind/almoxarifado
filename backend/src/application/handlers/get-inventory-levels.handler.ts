import type { GetInventoryLevelsQuery } from '../queries/inventory.queries';
import type { InventoryReadModel } from '../../infrastructure/read-models/inventory.read-model';

export class GetInventoryLevelsHandler {
  constructor(private readonly inventoryReadModel: InventoryReadModel) {}

  async execute(query: GetInventoryLevelsQuery) {
    return this.inventoryReadModel.getLevels({
      locationId: query.locationId,
      productId: query.productId,
    });
  }
}
