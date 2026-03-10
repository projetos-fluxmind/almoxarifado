import { Module } from '@nestjs/common';
import { InventoryController } from './inventory.controller';
import { AddStockHandler } from '../../application/handlers/add-stock.handler';
import { RemoveStockHandler } from '../../application/handlers/remove-stock.handler';
import { TransferStockHandler } from '../../application/handlers/transfer-stock.handler';
import { GetInventoryLevelsHandler } from '../../application/handlers/get-inventory-levels.handler';
import { GetLowStockItemsHandler } from '../../application/handlers/get-low-stock-items.handler';
import { GetStockHistoryHandler } from '../../application/handlers/get-stock-history.handler';

@Module({
  controllers: [InventoryController],
  providers: [
    AddStockHandler,
    RemoveStockHandler,
    TransferStockHandler,
    GetInventoryLevelsHandler,
    GetLowStockItemsHandler,
    GetStockHistoryHandler,
  ],
})
export class InventoryModule {}
