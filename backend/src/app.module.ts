import { Module } from '@nestjs/common';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { PurchaseOrdersModule } from './modules/purchase-orders/purchase-orders.module';
import { LocationsModule } from './modules/locations/locations.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';

@Module({
  imports: [
    InfrastructureModule,
    ProductsModule,
    InventoryModule,
    PurchaseOrdersModule,
    LocationsModule,
    SuppliersModule,
  ],
})
export class AppModule {}
