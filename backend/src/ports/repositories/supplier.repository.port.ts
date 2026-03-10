import { Supplier } from '../../domain/entities/supplier.entity';

export interface ISupplierRepository {
  save(supplier: Supplier): Promise<void>;
  findById(id: string): Promise<Supplier | null>;
  findAll(activeOnly?: boolean): Promise<Supplier[]>;
}
