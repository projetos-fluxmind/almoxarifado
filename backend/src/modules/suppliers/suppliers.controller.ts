import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { Supplier } from '../../domain/entities/supplier.entity';
import { SupplierRepository } from '../../infrastructure/repositories/supplier.repository';
import { v4 as uuidv4 } from 'uuid';

@Controller('api/suppliers')
export class SuppliersController {
  constructor(private readonly supplierRepo: SupplierRepository) {}

  @Post()
  async create(@Body() body: { name: string; document?: string; contact?: string }) {
    const supplier = Supplier.create({
      id: uuidv4(),
      name: body.name,
      document: body.document,
      contact: body.contact,
    });
    await this.supplierRepo.save(supplier);
    return { id: supplier.id };
  }

  @Get()
  async list(@Param('activeOnly') _activeOnly?: string) {
    const suppliers = await this.supplierRepo.findAll(true);
    return suppliers.map((s) => ({
      id: s.id,
      name: s.name,
      document: s.document,
      contact: s.contact,
      active: s.active,
    }));
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const supplier = await this.supplierRepo.findById(id);
    if (!supplier) return null;
    return {
      id: supplier.id,
      name: supplier.name,
      document: supplier.document,
      contact: supplier.contact,
      active: supplier.active,
    };
  }
}
