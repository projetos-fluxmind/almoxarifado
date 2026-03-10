import { v4 as uuidv4 } from 'uuid';
import { Product } from '../../domain/entities/product.entity';
import { productCreated } from '../../domain/events/product.events';
import type { CreateProductCommand } from '../commands/product.commands';
import type { ProductRepository } from '../../infrastructure/repositories/product.repository';
import type { InProcessEventPublisher } from '../../infrastructure/events/in-process-event-publisher';

export class CreateProductHandler {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly eventPublisher: InProcessEventPublisher,
  ) {}

  async execute(cmd: CreateProductCommand): Promise<{ id: string }> {
    const existing = await this.productRepo.findBySku(cmd.sku);
    if (existing) throw new Error(`Produto com SKU ${cmd.sku} já existe`);
    const id = uuidv4();
    const product = Product.create({
      id,
      sku: cmd.sku,
      name: cmd.name,
      description: cmd.description,
      categoryId: cmd.categoryId,
      categoryCode: cmd.categoryCode,
      categoryName: cmd.categoryName,
      unit: cmd.unit,
      reorderPoint: cmd.reorderPoint,
      minStock: cmd.minStock,
      maxStock: cmd.maxStock,
    });
    await this.productRepo.save(product);
    const event = productCreated(
      product.id,
      product.sku.value,
      product.name,
      product.categoryId
    );
    await this.eventPublisher.publish(event);
    return { id };
  }
}
