import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { CreatePurchaseOrderHandler } from '../../application/handlers/create-purchase-order.handler';
import { ReceivePurchaseOrderHandler } from '../../application/handlers/receive-purchase-order.handler';
import { GetPurchaseOrderByIdHandler, GetPurchaseOrdersHandler } from '../../application/handlers/get-purchase-orders.handler';

@Controller('api/purchase-orders')
export class PurchaseOrdersController {
  constructor(
    private readonly create: CreatePurchaseOrderHandler,
    private readonly receive: ReceivePurchaseOrderHandler,
    private readonly getById: GetPurchaseOrderByIdHandler,
    private readonly getOrders: GetPurchaseOrdersHandler,
  ) {}

  @Post()
  async createOrder(
    @Body()
    body: {
      number: string;
      supplierId: string;
      lines: Array<{ productId: string; quantity: number; unitPrice: number }>;
      expectedAt?: string;
    },
  ) {
    return this.create.execute({
      number: body.number,
      supplierId: body.supplierId,
      lines: body.lines,
      expectedAt: body.expectedAt,
    });
  }

  @Post(':id/receive')
  async receiveOrder(
    @Param('id') orderId: string,
    @Body() body: { locationId: string; lines: Array<{ lineId: string; quantityReceived: number }> },
  ) {
    return this.receive.execute({
      orderId,
      locationId: body.locationId,
      lines: body.lines,
    });
  }

  @Get()
  async list(@Query('status') status?: string) {
    return this.getOrders.execute({ status: status ?? null });
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.getById.execute({ id });
  }
}
