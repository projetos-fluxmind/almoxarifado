import { Module } from '@nestjs/common';
import { PurchaseOrdersController } from './purchase-orders.controller';
import { CreatePurchaseOrderHandler } from '../../application/handlers/create-purchase-order.handler';
import { ReceivePurchaseOrderHandler } from '../../application/handlers/receive-purchase-order.handler';
import { GetPurchaseOrderByIdHandler, GetPurchaseOrdersHandler } from '../../application/handlers/get-purchase-orders.handler';

@Module({
  controllers: [PurchaseOrdersController],
  providers: [
    CreatePurchaseOrderHandler,
    ReceivePurchaseOrderHandler,
    GetPurchaseOrderByIdHandler,
    GetPurchaseOrdersHandler,
  ],
})
export class PurchaseOrdersModule {}
