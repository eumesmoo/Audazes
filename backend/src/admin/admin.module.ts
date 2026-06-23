import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from '../prisma/prisma.module';
import { EscalaModule } from '../escalas/escala.module';

@Module({
  imports: [PrismaModule, EscalaModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
