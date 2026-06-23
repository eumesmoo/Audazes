import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MateriaisService {
  constructor(private prisma: PrismaService) {}

  async listAll() {
    return this.prisma.materialDidatico.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async create(data: { titulo: string, descricao: string, tipo: string, url: string }) {
    return this.prisma.materialDidatico.create({ data });
  }
}
