import { Processor, WorkerHost, OnWorkerEvent, InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { Logger } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service'; // Descomente para usar o Prisma Real

// Espelhamento das Enums do schema.prisma para tipagem
enum StatusEscala {
  BUSCANDO_POOL = 'BUSCANDO_POOL',
  ESCALADO = 'ESCALADO',
  RESERVA = 'RESERVA',
  RECUSADO = 'RECUSADO',
  CANCELADO = 'CANCELADO',
}

@Processor('escalas-queue', {
  // Limita a concorrência para 1 na instância para processar a "Ordem de Chegada" rigorosamente
  concurrency: 1, 
})
export class EscalaProcessor extends WorkerHost {
  private readonly logger = new Logger(EscalaProcessor.name);

  constructor(
    // private readonly prisma: PrismaService,
    @InjectQueue('escalas-queue') private readonly escalasQueue: Queue,
  ) {
    super();
  }

  /**
   * Ponto central de entrada do Worker do BullMQ
   */
  async process(job: Job<any, any, string>): Promise<any> {
    switch (job.name) {
      case 'generate-pool':
        return this.processarGeracaoPool(job.data);
      case 'process-match':
        return this.processarMatchEOrdemChegada(job.data);
      case 'check-expiration':
        return this.verificarExpiracao(job.data);
      default:
        this.logger.warn(`Job '${job.name}' recebido mas não mapeado no Worker.`);
    }
  }

  /**
   * 1. Lógica de Cron - Coleta de Clubes e Vagas para Pool
   */
  private async processarGeracaoPool(data: any) {
    this.logger.log(`[Gerar Pool] Lendo vagas avulsas/recorrentes para a semana...`);
    // const vagas = await this.prisma.escala.findMany({ where: { status: StatusEscala.BUSCANDO_POOL }});
    // Lógica para enviar notificações via WebSocket ou Firebase Cloud Messaging.
  }

  /**
   * 2. Lógica de Match e 4. Modo Urgência
   * Onde tratamos a concorrência e race conditions (Lock Otimista).
   */
  private async processarMatchEOrdemChegada(data: { escalaId: string; guardaVidasId: string; ordemChegada: number }) {
    const { escalaId, guardaVidasId } = data;

    // PrismaService injetado (Mock para ilustração tipada)
    const prisma = {} as any; 

    // Uso de Transação para prevenir leituras sujas
    await prisma.$transaction(async (tx: any) => {
      // Busca Escala e os Favoritos do Clube
      const escala = await tx.escala.findUnique({
        where: { id: escalaId },
        include: { clube: { include: { favoritos: true } } },
      });

      if (!escala) throw new Error('Escala referenciada não existe.');

      const isFavorito = escala.clube.favoritos.some((fav: any) => fav.id === guardaVidasId);

      // Tratamento Anti-Race Condition (Optimistic Locking)
      // O Prisma apenas atualiza se o status continuar sendo "BUSCANDO_POOL".
      // Se duas threads do Worker rodarem, apenas a primeira obterá o "count: 1".
      const matchResult = await tx.escala.updateMany({
        where: { 
          id: escalaId, 
          status: StatusEscala.BUSCANDO_POOL 
        },
        data: {
          guardaVidasId,
          status: StatusEscala.ESCALADO,
          checkInConfirmado: false, // Esperando confirmação ou vencimento do prazo
        },
      });

      // Se não atualizou, significa que outro Guarda-Vidas já pegou a vaga
      if (matchResult.count === 0) {
        this.logger.log(`[RACE CONDITION] Vaga ${escalaId} ocupada. Alocando GV ${guardaVidasId} como RESERVA.`);
        
        // Criaria registro na fila de Reservas ou atualizaria status em N:M (omitido para focar na lógica de escala)
        return;
      }

      this.logger.log(`MATCH EFETUADO! Guarda-vidas ${guardaVidasId} escalado na vaga ${escalaId}. Favorito: ${isFavorito}`);

      // 4. Modo de Urgência (Janela de 48h)
      const agora = new Date().getTime();
      const tempoParaEventoMs = escala.data.getTime() - agora;
      const horasParaEvento = tempoParaEventoMs / (1000 * 60 * 60);

      const isUrgencia = horasParaEvento < 48;
      const limiteEmHoras = isUrgencia ? 2 : 16;
      const expiracaoDelayMs = limiteEmHoras * 60 * 60 * 1000;

      // 3. Relógio de Expiração na Fila
      this.logger.log(`Agendando expiração para vaga ${escalaId} em ${limiteEmHoras}h (Modo Urgência: ${isUrgencia}).`);
      
      await this.escalasQueue.add('check-expiration', {
        escalaId,
        guardaVidasId,
      }, {
        delay: expiracaoDelayMs, // O BullMQ retém o job inativo no Redis por X horas.
        jobId: `exp-${escalaId}-${guardaVidasId}`, // Evita agendamento duplo
      });
    });
  }

  /**
   * 3. Relógio de Expiração (Punição por Inatividade)
   */
  private async verificarExpiracao(data: { escalaId: string; guardaVidasId: string }) {
    const { escalaId, guardaVidasId } = data;
    const prisma = {} as any; 

    await prisma.$transaction(async (tx: any) => {
      const escala = await tx.escala.findUnique({
        where: { id: escalaId },
      });

      // Se a escala já pertence a outro, ou foi cancelada, aborta a verificação.
      if (!escala || escala.guardaVidasId !== guardaVidasId) return;

      // Se passou X horas e NÃO confirmou o CheckIn
      if (escala.status === StatusEscala.ESCALADO && !escala.checkInConfirmado) {
        this.logger.warn(`TIMEOUT Atingido! GV ${guardaVidasId} não confirmou presença. Marcando como RECUSADO.`);

        // Volta a vaga para BUSCANDO_POOL, para o match tentar novamente com o próximo
        await tx.escala.update({
          where: { id: escalaId },
          data: {
            guardaVidasId: null,
            status: StatusEscala.BUSCANDO_POOL,
          },
        });

        // Simulação: Puxar o próximo GV do banco que estava como RESERVA
        // e adicionar novamente na fila de `process-match`.
        this.logger.log(`Convocando o próximo RESERVA do pool para a vaga ${escalaId}...`);
      } else {
        this.logger.log(`Escala ${escalaId} confirmada. Job de expiração cumprido sem penalidades.`);
      }
    });
  }

  @OnWorkerEvent('failed')
  onError(job: Job, error: Error) {
    this.logger.error(`O Job BullMQ ${job.name} (ID: ${job.id}) falhou estruturalmente. Erro: ${error.message}`, error.stack);
  }
}
