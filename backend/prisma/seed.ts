import { PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const senhaComum = await argon2.hash('123');

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@audazes.com' },
    update: {},
    create: {
      email: 'admin@audazes.com',
      senha: senhaComum,
      nome: 'Comando CBMRO',
      role: Role.ADMIN,
      telefone: '193'
    }
  });

  // Clube
  const clubeUser = await prisma.user.upsert({
    where: { email: 'clube@audazes.com' },
    update: {},
    create: {
      email: 'clube@audazes.com',
      senha: senhaComum,
      nome: 'Gestor Náutico Audazes',
      role: Role.CLUBE,
      telefone: '69999999999'
    }
  });

  await prisma.clubeProfile.upsert({
    where: { userId: clubeUser.id },
    update: {},
    create: {
      userId: clubeUser.id,
      nomeFantasia: 'Clube Náutico Audazes',
      cnpj: '00.000.000/0001-00',
      endereco: 'Av. Farquar, 123 - Olaria, Porto Velho',
      contratoRecorrente: true
    }
  });

  // Guarda-Vidas
  const gvUser = await prisma.user.upsert({
    where: { email: 'gv@audazes.com' },
    update: {},
    create: {
      email: 'gv@audazes.com',
      senha: senhaComum,
      nome: 'Sgt. João Silva',
      role: Role.GUARDA_VIDAS,
      telefone: '69988888888'
    }
  });

  await prisma.guardaVidasProfile.upsert({
    where: { userId: gvUser.id },
    update: {},
    create: {
      userId: gvUser.id,
      numeroCertificado: '123456',
      dataEmissaoCertificado: new Date('2023-01-01'),
      statusAprovacao: true
    }
  });

  console.log('Seed realizado com sucesso! Usuários criados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
