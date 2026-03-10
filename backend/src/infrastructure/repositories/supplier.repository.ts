import { Injectable } from '@nestjs/common';
import { Supplier } from '../../domain/entities/supplier.entity';
import type { ISupplierRepository } from '../../ports/repositories/supplier.repository.port';
import type { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupplierRepository implements ISupplierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(supplier: Supplier): Promise<void> {
    await this.prisma.supplier.upsert({
      where: { id: supplier.id },
      create: {
        id: supplier.id,
        name: supplier.name,
        document: supplier.document,
        contact: supplier.contact,
        active: supplier.active,
      },
      update: {
        name: supplier.name,
        document: supplier.document,
        contact: supplier.contact,
        active: supplier.active,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<Supplier | null> {
    const row = await this.prisma.supplier.findUnique({
      where: { id },
    });
    if (!row) return null;
    return Supplier.reconstitute({
      id: row.id,
      name: row.name,
      document: row.document,
      contact: row.contact,
      active: row.active,
    });
  }

  async findAll(activeOnly = true): Promise<Supplier[]> {
    const rows = await this.prisma.supplier.findMany({
      where: activeOnly ? { active: true } : undefined,
    });
    return rows.map((row) =>
      Supplier.reconstitute({
        id: row.id,
        name: row.name,
        document: row.document,
        contact: row.contact,
        active: row.active,
      })
    );
  }
}
