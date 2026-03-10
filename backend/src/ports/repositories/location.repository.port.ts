import { WarehouseLocation } from '../../domain/entities/warehouse-location.entity';

export interface ILocationRepository {
  save(location: WarehouseLocation): Promise<void>;
  findById(id: string): Promise<WarehouseLocation | null>;
  findByCode(code: string): Promise<WarehouseLocation | null>;
  findAll(): Promise<WarehouseLocation[]>;
}
