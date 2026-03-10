import { InventoryItem } from '../../domain/entities/inventory-item.entity';

export interface IInventoryRepository {
  save(item: InventoryItem): Promise<void>;
  findById(id: string): Promise<InventoryItem | null>;
  findByProductAndLocation(productId: string, locationId: string): Promise<InventoryItem | null>;
}
