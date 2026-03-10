import type { GetPurchaseOrderByIdQuery, GetPurchaseOrdersQuery } from '../queries/purchase-order.queries';
import type { PurchaseOrderReadModel } from '../../infrastructure/read-models/purchase-order.read-model';

export class GetPurchaseOrderByIdHandler {
  constructor(private readonly orderReadModel: PurchaseOrderReadModel) {}

  async execute(query: GetPurchaseOrderByIdQuery) {
    return this.orderReadModel.getById(query.id);
  }
}

export class GetPurchaseOrdersHandler {
  constructor(private readonly orderReadModel: PurchaseOrderReadModel) {}

  async execute(query: GetPurchaseOrdersQuery) {
    return this.orderReadModel.getOrders(query.status);
  }
}
