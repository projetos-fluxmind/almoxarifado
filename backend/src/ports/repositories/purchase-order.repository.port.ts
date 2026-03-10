import { PurchaseOrder } from '../../domain/entities/purchase-order.entity';

export interface IPurchaseOrderRepository {
  save(order: PurchaseOrder): Promise<void>;
  findById(id: string): Promise<PurchaseOrder | null>;
  findByNumber(number: string): Promise<PurchaseOrder | null>;
  findAll(status?: string): Promise<PurchaseOrder[]>;
}
