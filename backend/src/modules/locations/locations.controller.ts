import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { WarehouseLocation } from '../../domain/entities/warehouse-location.entity';
import { LocationRepository } from '../../infrastructure/repositories/location.repository';
import { v4 as uuidv4 } from 'uuid';

@Controller('api/locations')
export class LocationsController {
  constructor(private readonly locationRepo: LocationRepository) {}

  @Post()
  async create(
    @Body() body: { code: string; name: string; type?: 'WAREHOUSE' | 'BRANCH' | 'CELL' | 'SHELF'; parentId?: string },
  ) {
    const location = WarehouseLocation.create({
      id: uuidv4(),
      code: body.code,
      name: body.name,
      type: body.type ?? 'WAREHOUSE',
      parentId: body.parentId,
    });
    await this.locationRepo.save(location);
    return { id: location.id };
  }

  @Get()
  async list() {
    const locations = await this.locationRepo.findAll();
    return locations.map((l) => ({
      id: l.id,
      code: l.code.value,
      name: l.name,
      type: l.type,
      parentId: l.parentId,
    }));
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const location = await this.locationRepo.findById(id);
    if (!location) return null;
    return {
      id: location.id,
      code: location.code.value,
      name: location.name,
      type: location.type,
      parentId: location.parentId,
    };
  }
}
