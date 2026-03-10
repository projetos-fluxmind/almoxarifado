import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const cat = await prisma.productCategory.upsert({
    where: { code: 'GERAL' },
    update: {},
    create: { code: 'GERAL', name: 'Geral' },
  });
  await prisma.warehouseLocation.upsert({
    where: { code: 'PRINCIPAL' },
    update: {},
    create: { code: 'PRINCIPAL', name: 'Almoxarifado Principal', type: 'WAREHOUSE' },
  });
  const existingSupplier = await prisma.supplier.findFirst({ where: { name: 'Fornecedor Padrão' } });
  if (!existingSupplier) {
    await prisma.supplier.create({
      data: { name: 'Fornecedor Padrão', active: true },
    });
  }
  console.log('Seed: categoria GERAL, local PRINCIPAL e fornecedor padrão criados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
