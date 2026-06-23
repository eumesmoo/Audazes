import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EscalaAutomacaoService } from './escala-automacao.service';

@Injectable()
export class EscalaCronService {
  private readonly logger = new Logger(EscalaCronService.name);

  constructor(private readonly automacao: EscalaAutomacaoService) {}

  // Roda a cada minuto em ambiente de desenvolvimento (Pode ser mudado para EVERY_DAY_AT_MIDNIGHT depois)
  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    this.logger.debug('Iniciando o Job Agendado: Motor de Alocação de Escalas');
    try {
      const resultado = await this.automacao.rodarAlocacao();
      if (resultado.totalProcessado > 0) {
        this.logger.log(`CronJob Concluído: ${resultado.totalProcessado} vagas analisadas, ${resultado.totalAlocado} escalas fechadas com sucesso.`);
      }
    } catch (e) {
      this.logger.error('Erro ao executar o CronJob de Alocação', e);
    }
  }
}
