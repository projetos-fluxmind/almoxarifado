import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { AddStockHandler } from '../../application/handlers/add-stock.handler';
import { RemoveStockHandler } from '../../application/handlers/remove-stock.handler';
import { TransferStockHandler } from '../../application/handlers/transfer-stock.handler';
import { GetInventoryLevelsHandler } from '../../application/handlers/get-inventory-levels.handler';
import { GetLowStockItemsHandler } from '../../application/handlers/get-low-stock-items.handler';
import { GetStockHistoryHandler } from '../../application/handlers/get-stock-history.handler';

@Controller('api/inventory')
export class InventoryController {
  constructor(
    private readonly addStock: AddStockHandler,
    private readonly removeStock: RemoveStockHandler,
    private readonly transferStock: TransferStockHandler,
    private readonly getLevels: GetInventoryLevelsHandler,
    private readonly getLowStock: GetLowStockItemsHandler,
    private readonly getHistory: GetStockHistoryHandler,
  ) {}

  @Post('add')
  async add(@Body() body: { productId: string; locationId: string; quantity: number; unit: string; reason?: string; reference?: string }) {
    return this.addStock.execute({
      productId: body.productId,
      locationId: body.locationId,
      quantity: body.quantity,
      unit: body.unit ?? 'UN',
      reason: body.reason,
      reference: body.reference,
    });
  }

  @Post('remove')
  async remove(@Body() body: { productId: string; locationId: string; quantity: number; reason?: string; reference?: string }) {
    return this.removeStock.execute({
      productId: body.productId,
      locationId: body.locationId,
      quantity: body.quantity,
      reason: body.reason,
      reference: body.reference,
    });
  }

  @Post('transfer')
  async transfer(@Body() body: { productId: string; fromLocationId: string; toLocationId: string; quantity: number; reference?: string }) {
    return this.transferStock.execute({
      productId: body.productId,
      fromLocationId: body.fromLocationId,
      toLocationId: body.toLocationId,
      quantity: body.quantity,
      reference: body.reference,
    });
  }

  @Get('levels')
  async levels(@Query('locationId') locationId?: string, @Query('productId') productId?: string) {
    return this.getLevels.execute({ locationId: locationId ?? null, productId: productId ?? null });
  }

  @Get('low-stock')
  async lowStock(@Query('locationId') locationId?: string) {
    return this.getLowStock.execute({ locationId: locationId ?? null });
  }

  @Get('history')
  async history(
    @Query('productId') productId?: string,
    @Query('locationId') locationId?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('limit') limit?: string,
  ) {
    return this.getHistory.execute({
      productId: productId ?? null,
      locationId: locationId ?? null,
      fromDate,
      toDate,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }
}
