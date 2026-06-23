import { Controller, Post, Get, Body, Req, Param, UseGuards } from '@nestjs/common';
import { EscalaService } from './escala.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('escalas')
@UseGuards(JwtAuthGuard)
export class EscalaController {
  constructor(private readonly escalaService: EscalaService) {}

  @Post('solicitar')
  async solicitarEscala(@Req() req: any, @Body() dto: any) {
    return this.escalaService.solicitarEscala(req.user.id, dto);
  }

  @Get('clube/minhas-escalas')
  async getMinhasEscalas(@Req() req: any) {
    return this.escalaService.listPorClube(req.user.sub);
  }

  @Get('gv/minhas-escalas')
  async getMinhasEscalasGv(@Req() req: any) {
    return this.escalaService.listPorGv(req.user.sub);
  }

  @Post(':id/checkin')
  async fazerCheckin(@Param('id') escalaId: string, @Req() req: any) {
    return this.escalaService.checkIn(escalaId, req.user.sub);
  }

  @Post(':id/checkout')
  async fazerCheckout(@Param('id') escalaId: string, @Req() req: any) {
    return this.escalaService.checkOut(escalaId, req.user.sub);
  }

  @Post(':id/cancelar')
  async cancelarEscala(@Param('id') escalaId: string, @Req() req: any) {
    return this.escalaService.cancelarEscala(escalaId, req.user.sub);
  }
}
