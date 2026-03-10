import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { ProductRepository } from './repositories/product.repository';
import { InventoryRepository } from './repositories/inventory.repository';
import { LocationRepository } from './repositories/location.repository';
import { SupplierRepository } from './repositories/supplier.repository';
import { PurchaseOrderRepository } from './repositories/purchase-order.repository';
import { StockMovementRecorder } from './repositories/stock-movement.recorder';
import { InProcessEventPublisher } from './events/in-process-event-publisher';
import { ProductReadModel } from './read-models/product.read-model';
import { InventoryReadModel } from './read-models/inventory.read-model';
import { PurchaseOrderReadModel } from './read-models/purchase-order.read-model';

@Global()
@Module({
  providers: [
    PrismaService,
    ProductRepository,
    InventoryRepository,
    LocationRepository,
    SupplierRepository,
    PurchaseOrderRepository,
    StockMovementRecorder,
    InProcessEventPublisher,
    ProductReadModel,
    InventoryReadModel,
    PurchaseOrderReadModel,
  ],
  exports: [
    PrismaService,
    ProductRepository,
    InventoryRepository,
    LocationRepository,
    SupplierRepository,
    PurchaseOrderRepository,
    StockMovementRecorder,
    InProcessEventPublisher,
    ProductReadModel,
    InventoryReadModel,
    PurchaseOrderReadModel,
  ],
})
export class InfrastructureModule {}
