import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { MateriaisService } from './materiais.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('materiais')
export class MateriaisController {
  constructor(private readonly materiaisService: MateriaisService) {}

  @Get()
  async listMateriais() {
    return this.materiaisService.listAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async criarMaterial(@Body() dto: { titulo: string, descricao: string, tipo: string, url: string }) {
    return this.materiaisService.create(dto);
  }
}
