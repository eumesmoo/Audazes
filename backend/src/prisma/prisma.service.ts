import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    try {
      await this.$connect();
    } catch (e) {
      console.warn('⚠️ Prisma não conectou ao banco de dados (Docker desligado?). Operando em modo de simulação.');
    }
  }
}
