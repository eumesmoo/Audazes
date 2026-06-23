import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EscalaAutomacaoService } from '../escalas/escala-automacao.service';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly escalaAutomacaoService: EscalaAutomacaoService
  ) {}

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardMetrics();
  }

  @Post('rodar-sorteio')
  async rodarSorteio() {
    return this.escalaAutomacaoService.rodarAlocacao();
  }

  @Get('pendentes')
  async getPendentes() {
    return this.adminService.getPendentes();
  }

  @Post('aprovar/:id')
  async aprovarUsuario(@Param('id') id: string) {
    return this.adminService.aprovarUsuario(id);
  }

  @Get('faturamento')
  async getFaturamento() {
    return this.adminService.gerarRelatorioFaturamento();
  }
}
