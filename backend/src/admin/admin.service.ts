import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../notifications/email.service';
import { WhatsappService } from '../notifications/whatsapp.service';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private whatsappService: WhatsappService
  ) {}

  async getDashboardMetrics() {
    const totalGuardavidas = await this.prisma.guardaVidasProfile.count({ where: { statusAprovacao: true } });
    const poolAtivos = await this.prisma.poolDisponibilidadeSemanal.count();
    const vagasAbertas = await this.prisma.escala.count({ where: { status: 'BUSCANDO_POOL' } });
    const vagasPreenchidas = await this.prisma.escala.count({ where: { status: 'ESCALADO' } });

    const ultimasEscalas = await this.prisma.escala.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        clube: true,
        guardaVidas: { include: { user: true } }
      }
    });

    return {
      metrics: { totalGuardavidas, poolAtivos, vagasAbertas, vagasPreenchidas },
      ultimasEscalas: ultimasEscalas.map(e => ({
        id: e.id,
        clube: e.clube.nomeFantasia,
        data: e.data.toLocaleDateString('pt-BR'),
        horario: `${e.horarioInicio.getHours()}h às ${e.horarioTermino.getHours()}h`,
        status: e.status,
        gvNome: e.guardaVidas?.user.nome || 'Pendente'
      }))
    };
  }

  async getPendentes() {
    const pendentesGV = await this.prisma.user.findMany({
      where: { role: 'GUARDA_VIDAS', guardaVidasProfile: { statusAprovacao: false } },
      include: { guardaVidasProfile: true }
    });

    const pendentesClube = await this.prisma.user.findMany({
      where: { role: 'CLUBE', clubeProfile: { statusAprovacao: false } },
      include: { clubeProfile: true }
    });

    return [
      ...pendentesGV.map(u => ({ id: u.id, nome: u.nome, role: u.role, email: u.email, documento: u.guardaVidasProfile?.numeroCertificado })),
      ...pendentesClube.map(u => ({ id: u.id, nome: u.nome, role: u.role, email: u.email, documento: u.clubeProfile?.cnpj }))
    ];
  }

  async aprovarUsuario(id: string) {
    // Buscar o user para saber o tipo
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error('Usuário não encontrado');

    if (user.role === 'GUARDA_VIDAS') {
      await this.prisma.guardaVidasProfile.update({
        where: { userId: id },
        data: { statusAprovacao: true }
      });
    } else if (user.role === 'CLUBE') {
      await this.prisma.clubeProfile.update({
        where: { userId: id },
        data: { statusAprovacao: true }
      });
    }

    // Notificações de Aprovação
    this.emailService.sendEmail(
      user.email,
      'Acesso Aprovado - CBMRO',
      `<div style="font-family: sans-serif; color: #1A365D;">
         <h2>Acesso Aprovado!</h2>
         <p>Olá, <b>${user.nome}</b>. O Comando liberou seu acesso ao Sistema Audazes.</p>
         <p>Você já pode acessar a plataforma utilizando seu e-mail e senha.</p>
       </div>`
    );

    if (user.telefone) {
      this.whatsappService.sendMessage(
        user.telefone,
        `*🚨 Comando CBMRO:*\nOlá ${user.nome}! Seu acesso ao *Sistema Audazes* foi APROVADO. Você já pode fazer login na plataforma.`
      );
    }

    return { success: true };
  }

  async gerarRelatorioFaturamento() {
    const TAXA_HORA = 30.00; // R$ 30 por hora
    
    // Busca apenas escalas concluídas
    const escalas = await this.prisma.escala.findMany({
      where: { status: 'CONCLUIDO' },
      include: {
        clube: true,
        guardaVidas: { include: { user: true } }
      }
    });

    let totalFaturado = 0;
    let horasTotais = 0;
    
    // Agrupadores
    const porClube: Record<string, { nome: string; horas: number; valorDevido: number }> = {};
    const porGv: Record<string, { nome: string; horas: number; valorReceber: number }> = {};

    for (const esc of escalas) {
      if (!esc.checkInAt || !esc.checkOutAt) continue;

      const diffMs = esc.checkOutAt.getTime() - esc.checkInAt.getTime();
      const diffHoras = diffMs / (1000 * 60 * 60);
      const valor = diffHoras * TAXA_HORA;

      totalFaturado += valor;
      horasTotais += diffHoras;

      // Agrupar Clube
      const cId = esc.clube.id;
      if (!porClube[cId]) porClube[cId] = { nome: esc.clube.nomeFantasia, horas: 0, valorDevido: 0 };
      porClube[cId].horas += diffHoras;
      porClube[cId].valorDevido += valor;

      // Agrupar GV
      if (esc.guardaVidas) {
        const gId = esc.guardaVidas.id;
        if (!porGv[gId]) porGv[gId] = { nome: esc.guardaVidas.user.nome, horas: 0, valorReceber: 0 };
        porGv[gId].horas += diffHoras;
        porGv[gId].valorReceber += valor;
      }
    }

    return {
      metricas: {
        totalFaturado,
        horasTotais,
        ticketMedio: escalas.length > 0 ? totalFaturado / escalas.length : 0
      },
      recebiveis: Object.values(porClube).sort((a, b) => b.valorDevido - a.valorDevido),
      repasses: Object.values(porGv).sort((a, b) => b.valorReceber - a.valorReceber)
    };
  }
}
