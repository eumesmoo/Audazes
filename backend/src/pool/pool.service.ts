import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DiaSemana } from '@prisma/client';

@Injectable()
export class PoolService {
  private readonly logger = new Logger(PoolService.name);

  constructor(private prisma: PrismaService) {}

  async submitPool(userId: string, dias: DiaSemana[]) {
    this.logger.log(`Buscando perfil do Guarda-Vidas para o User: ${userId}`);
    const gvProfile = await this.prisma.guardaVidasProfile.findUnique({
      where: { userId }
    });

    if (!gvProfile) {
      throw new Error('Perfil de Guarda-Vidas não encontrado para este usuário.');
    }

    this.logger.log(`Salvando disponibilidade para o Guarda-Vidas ${gvProfile.id}: ${dias.join(', ')}`);
    const registro = await this.prisma.poolDisponibilidadeSemanal.create({
      data: {
        guardaVidasId: gvProfile.id,
        diasDisponiveis: dias
      }
    });
    return { success: true, registro };
  }

  async getStatus(userId: string) {
    try {
      const gvProfile = await this.prisma.guardaVidasProfile.findUnique({
        where: { userId }
      });

      if (!gvProfile) {
         return { poolSubmitted: false, plantaoConfirmado: null };
      }

      const submitted = await this.prisma.poolDisponibilidadeSemanal.findFirst({
        where: { guardaVidasId: gvProfile.id },
        orderBy: { createdAt: 'desc' }
      });

      const plantao = await this.prisma.escala.findFirst({
        where: {
          guardaVidasId: gvProfile.id, 
          status: 'ESCALADO',
          data: { gte: new Date() }
        },
        include: { clube: true },
        orderBy: { data: 'asc' }
      });

      return {
        poolSubmitted: !!submitted,
        plantaoConfirmado: plantao ? {
          clube: plantao.clube.nomeFantasia,
          data: plantao.data.toLocaleDateString('pt-BR'),
          horario: `${plantao.horarioInicio.getHours()}h às ${plantao.horarioTermino.getHours()}h`,
          endereco: plantao.clube.endereco
        } : null
      };
    } catch (error) {
      return { poolSubmitted: false, plantaoConfirmado: null };
    }
  }
}
