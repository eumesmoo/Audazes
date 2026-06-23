import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DiaSemana } from '@prisma/client';
import { WhatsappService } from '../notifications/whatsapp.service';

@Injectable()
export class EscalaAutomacaoService {
  private readonly logger = new Logger(EscalaAutomacaoService.name);

  constructor(
    private prisma: PrismaService,
    private whatsappService: WhatsappService
  ) {}

  /**
   * Converte o Date de JS (0 = Domingo, 1 = Segunda) para o Enum DiaSemana do Prisma
   */
  private getDiaSemanaPrisma(date: Date): DiaSemana {
    const map: Record<number, DiaSemana> = {
      0: DiaSemana.DOMINGO,
      1: DiaSemana.SEGUNDA,
      2: DiaSemana.TERCA,
      3: DiaSemana.QUARTA,
      4: DiaSemana.QUINTA,
      5: DiaSemana.SEXTA,
      6: DiaSemana.SABADO,
    };
    // getUTCDay() garante que não há confusão de timezone com datas gravadas em UTC
    return map[date.getUTCDay()];
  }

  /**
   * O Motor de Alocação
   */
  async rodarAlocacao(): Promise<{ totalProcessado: number; totalAlocado: number }> {
    this.logger.log('Iniciando o Sorteio/Alocação Automática de Vagas...');
    let alocados = 0;

    // 1. Pega todas as vagas (Escalas) aguardando Guarda-Vidas
    const vagas = await this.prisma.escala.findMany({
      where: { status: 'BUSCANDO_POOL' },
      orderBy: { data: 'asc' }, // Prioriza as vagas mais próximas cronologicamente
    });

    for (const vaga of vagas) {
      const diaSemana = this.getDiaSemanaPrisma(vaga.data);
      this.logger.log(`Processando Vaga ${vaga.id} - Dia: ${diaSemana}`);

      // 2. Busca Guarda-Vidas disponíveis nesse dia, ordenados pela ORDEM DE CHEGADA
      const poolAtivo = await this.prisma.poolDisponibilidadeSemanal.findMany({
        where: {
          diasDisponiveis: {
            has: diaSemana
          }
        },
        orderBy: { ordemChegada: 'asc' }, // FIFO: Primeiro a se oferecer, primeiro a levar
        include: { guardaVidas: { include: { user: true } } }
      });

      let gvAlocadoId: string | null = null;
      let gvAlocadoPhone: string | null = null;
      let gvAlocadoName: string | null = null;

      for (const registro of poolAtivo) {
        const gvId = registro.guardaVidasId;

        // 3. Verifica se este GV já não foi escalado para ESTE MESMO DIA
        const jaEscalado = await this.prisma.escala.findFirst({
          where: {
            guardaVidasId: gvId,
            data: vaga.data,
            status: 'ESCALADO'
          }
        });

        if (!jaEscalado) {
          // Bingo! Encontramos um match livre.
          gvAlocadoId = gvId;
          gvAlocadoPhone = registro.guardaVidas.user.telefone;
          gvAlocadoName = registro.guardaVidas.user.nome;
          break;
        }
      }

      // 4. Se encontrou, atualiza a Vaga e o Status
      if (gvAlocadoId) {
        await this.prisma.escala.update({
          where: { id: vaga.id },
          data: {
            guardaVidasId: gvAlocadoId,
            status: 'ESCALADO'
          }
        });
        this.logger.log(`Vaga ${vaga.id} preenchida pelo GV ${gvAlocadoId}!`);
        alocados++;

        // Envia notificação de WhatsApp para o Bombeiro Escalao
        if (gvAlocadoPhone) {
          const dataEscala = vaga.data.toLocaleDateString('pt-BR');
          const horaInicio = vaga.horarioInicio.getHours();
          this.whatsappService.sendMessage(
            gvAlocadoPhone,
            `*🚨 NOVA MISSÃO - CBMRO:*\n\nBombeiro(a) *${gvAlocadoName}*, você foi escalado(a) automaticamente para uma nova missão de Salvamento Aquático!\n\n📅 Data: ${dataEscala}\n⏰ Início: ${horaInicio}h00\n📍 Dirija-se ao local da escala.`
          );
        }

      } else {
        this.logger.log(`Nenhum Guarda-Vidas livre encontrado para a Vaga ${vaga.id}.`);
      }
    }

    this.logger.log(`Alocação Finalizada. Processados: ${vagas.length}. Alocados: ${alocados}.`);
    return { totalProcessado: vagas.length, totalAlocado: alocados };
  }
}
