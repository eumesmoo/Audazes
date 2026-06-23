import { Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common';
import { PoolService } from './pool.service';
import { DiaSemana } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('pool')
@UseGuards(JwtAuthGuard)
export class PoolController {
  constructor(private readonly poolService: PoolService) {}

  @Get('me')
  async getStatus(@Req() req: any) {
    return this.poolService.getStatus(req.user.id);
  }

  @Post('submit')
  async submitPool(@Req() req: any, @Body() body: { dias: DiaSemana[] }) {
    return this.poolService.submitPool(req.user.id, body.dias);
  }
}
