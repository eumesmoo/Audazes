import { Module } from '@nestjs/common';
import { EscalaService } from './escala.service';
import { EscalaController } from './escala.controller';
import { PrismaModule } from '../prisma/prisma.module';

// O Processor e o AutomacaoService foram criados previamente. 
// Vamos inclui-los no Módulo oficial agora.
import { BullModule } from '@nestjs/bullmq';
import { EscalaProcessor } from './escala.processor';
import { EscalaAutomacaoService } from './escala-automacao.service';
import { EscalaCronService } from './escala-cron.service';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'escalas-queue',
    }),
  ],
  controllers: [EscalaController],
  providers: [EscalaService, EscalaProcessor, EscalaAutomacaoService, EscalaCronService],
  exports: [EscalaService, EscalaAutomacaoService],
})
export class EscalaModule {}
