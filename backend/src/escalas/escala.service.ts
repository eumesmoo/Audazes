import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EscalaService {
  private readonly logger = new Logger(EscalaService.name);
  constructor(private prisma: PrismaService) {}

  async solicitarEscala(userId: string, dto: any) {
    this.logger.log(`Clube solicitando escala. User ID: ${userId}`);
    const clube = await this.prisma.clubeProfile.findUnique({ where: { userId } });
    if (!clube) {
      throw new Error('Acesso negado: Seu perfil não é de um Clube.');
    }

    const dataDate = new Date(dto.data);
    const inicioDate = new Date(`${dto.data}T${dto.horarioInicio}:00Z`);
    const terminoDate = new Date(`${dto.data}T${dto.horarioTermino}:00Z`);

    const escala = await this.prisma.escala.create({
      data: {
        clubeId: clube.id,
        data: dataDate,
        horarioInicio: inicioDate,
        horarioTermino: terminoDate,
        tipo: dto.tipo || 'AVULSO',
        status: 'BUSCANDO_POOL',
      }
    });

    this.logger.log(`Nova vaga em aberto criada! ID: ${escala.id}`);
    return escala;
  }

  async listPorClube(userId: string) {
    const clube = await this.prisma.clubeProfile.findUnique({ where: { userId } });
    if (!clube) throw new Error('Clube não encontrado');
    return this.prisma.escala.findMany({ where: { clubeId: clube.id }, include: { guardaVidas: { include: { user: true } } } });
  }

  async listPorGv(userId: string) {
    const gv = await this.prisma.guardaVidasProfile.findUnique({ where: { userId } });
    if (!gv) throw new Error('Guarda-Vidas não encontrado');
    return this.prisma.escala.findMany({ 
      where: { guardaVidasId: gv.id },
      include: { clube: true },
      orderBy: { data: 'asc' }
    });
  }

  async checkIn(escalaId: string, userId: string) {
    const gv = await this.prisma.guardaVidasProfile.findUnique({ where: { userId } });
    if (!gv) throw new Error('Guarda-Vidas não encontrado');

    const escala = await this.prisma.escala.findFirst({
      where: { id: escalaId, guardaVidasId: gv.id, status: 'ESCALADO' }
    });

    if (!escala) throw new Error('Escala inválida ou não pertence a este usuário.');

    return this.prisma.escala.update({
      where: { id: escalaId },
      data: {
        status: 'EM_ANDAMENTO',
        checkInAt: new Date(),
        checkInConfirmado: true
      }
    });
  }

  async checkOut(escalaId: string, userId: string) {
    const gv = await this.prisma.guardaVidasProfile.findUnique({ where: { userId } });
    if (!gv) throw new Error('Guarda-Vidas não encontrado');

    const escala = await this.prisma.escala.findFirst({
      where: { id: escalaId, guardaVidasId: gv.id, status: 'EM_ANDAMENTO' }
    });

    if (!escala) throw new Error('Escala não está em andamento para este usuário.');

    return this.prisma.escala.update({
      where: { id: escalaId },
      data: {
        status: 'CONCLUIDO',
        checkOutAt: new Date()
      }
    });
  }

  async cancelarEscala(escalaId: string, userId: string) {
    const gv = await this.prisma.guardaVidasProfile.findUnique({ where: { userId } });
    if (!gv) throw new Error('Guarda-Vidas não encontrado');

    const escala = await this.prisma.escala.findFirst({
      where: { id: escalaId, guardaVidasId: gv.id, status: 'ESCALADO' }
    });

    if (!escala) throw new Error('Escala não pode ser cancelada (já passou do prazo ou status inválido).');

    return this.prisma.escala.update({
      where: { id: escalaId },
      data: {
        status: 'BUSCANDO_POOL',
        guardaVidasId: null
      }
    });
  }

  async getMinhasEscalas(userId: string) {
    const clube = await this.prisma.clubeProfile.findUnique({ where: { userId } });
    if (!clube) return [];

    const escalas = await this.prisma.escala.findMany({
      where: { clubeId: clube.id },
      include: {
        guardaVidas: {
          include: { user: true }
        }
      },
      orderBy: { data: 'asc' }
    });

    return escalas.map(e => ({
      id: e.id,
      data: e.data.toISOString().split('T')[0],
      horario: `${e.horarioInicio.getUTCHours()}h às ${e.horarioTermino.getUTCHours()}h`,
      tipo: e.tipo,
      status: e.status,
      gvNome: e.guardaVidas?.user.nome || null,
      gvTelefone: e.guardaVidas?.user.telefone || null
    }));
  }
}
