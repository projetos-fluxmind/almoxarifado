import { Injectable } from '@nestjs/common';
import { WarehouseLocation } from '../../domain/entities/warehouse-location.entity';
import type { ILocationRepository } from '../../ports/repositories/location.repository.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LocationRepository implements ILocationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(location: WarehouseLocation): Promise<void> {
    await this.prisma.warehouseLocation.upsert({
      where: { id: location.id },
      create: {
        id: location.id,
        code: location.code.value,
        name: location.name,
        type: location.type,
        parentId: location.parentId,
      },
      update: {
        code: location.code.value,
        name: location.name,
        type: location.type,
        parentId: location.parentId,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<WarehouseLocation | null> {
    const row = await this.prisma.warehouseLocation.findUnique({
      where: { id },
    });
    if (!row) return null;
    return WarehouseLocation.reconstitute({
      id: row.id,
      code: row.code,
      name: row.name,
      type: row.type as 'WAREHOUSE' | 'BRANCH' | 'CELL' | 'SHELF',
      parentId: row.parentId,
    });
  }

  async findByCode(code: string): Promise<WarehouseLocation | null> {
    const row = await this.prisma.warehouseLocation.findUnique({
      where: { code: code.toUpperCase() },
    });
    if (!row) return null;
    return WarehouseLocation.reconstitute({
      id: row.id,
      code: row.code,
      name: row.name,
      type: row.type as 'WAREHOUSE' | 'BRANCH' | 'CELL' | 'SHELF',
      parentId: row.parentId,
    });
  }

  async findAll(): Promise<WarehouseLocation[]> {
    const rows = await this.prisma.warehouseLocation.findMany();
    return rows.map((row) =>
      WarehouseLocation.reconstitute({
        id: row.id,
        code: row.code,
        name: row.name,
        type: row.type as 'WAREHOUSE' | 'BRANCH' | 'CELL' | 'SHELF',
        parentId: row.parentId,
      })
    );
  }
}
