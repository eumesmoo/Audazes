import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';
import { Role } from '@prisma/client';
import { EmailService } from '../notifications/email.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        clubeProfile: true,
        guardaVidasProfile: true
      }
    });

    if (user && await argon2.verify(user.senha, pass)) {
      // Verificação de Aprovação do Comando
      if (user.role === 'GUARDA_VIDAS' && user.guardaVidasProfile && !user.guardaVidasProfile.statusAprovacao) {
        throw new UnauthorizedException('Seu cadastro de Guarda-Vidas ainda está em análise pelo Comando.');
      }
      
      if (user.role === 'CLUBE' && user.clubeProfile && !user.clubeProfile.statusAprovacao) {
        throw new UnauthorizedException('Seu cadastro de Clube ainda está em análise pelo Comando.');
      }

      const { senha, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role, nome: user.nome };
    
    const accessToken = this.jwtService.sign(payload, {
      secret: 'chave-super-secreta-audazes-cbmro',
      expiresIn: '8h'
    });

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        nome: user.nome,
        role: user.role
      }
    };
  }

  async register(dto: any) {
    const userExiste = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (userExiste) throw new UnauthorizedException('E-mail já está em uso.');

    const hash = await argon2.hash(dto.senha);
    const roleEnum = dto.role === 'CLUBE' ? Role.CLUBE : Role.GUARDA_VIDAS;

    const user = await this.prisma.user.create({
      data: {
        nome: dto.nome,
        email: dto.email,
        telefone: dto.telefone || 'Sem Telefone',
        senha: hash,
        role: roleEnum,
        
        ...(roleEnum === 'CLUBE' && {
          clubeProfile: {
            create: {
              nomeFantasia: dto.nomeFantasia || dto.nome,
              cnpj: dto.documento || '00.000.000/0001-00',
              endereco: 'Pendente',
              statusAprovacao: false
            }
          }
        }),
        ...(roleEnum === 'GUARDA_VIDAS' && {
          guardaVidasProfile: {
            create: {
              numeroCertificado: dto.documento || 'PENDENTE',
              dataEmissaoCertificado: new Date(),
              statusAprovacao: false
            }
          }
        })
      }
    });

    this.logger.log(`Novo usuário registrado: ${user.email} - Role: ${user.role}`);
    
    // Dispara Email Assíncrono de Boas Vindas
    this.emailService.sendEmail(
      user.email, 
      'Seu Cadastro está em Análise - CBMRO', 
      `<div style="font-family: sans-serif; color: #1A365D;">
         <h2>Bem-vindo ao Sistema Audazes</h2>
         <p>Olá, <b>${user.nome}</b>! Seu cadastro foi recebido com sucesso.</p>
         <p>O Comando realizará a triagem e liberação do seu acesso em breve. Você será notificado por e-mail e WhatsApp.</p>
       </div>`
    );

    return { message: 'Cadastro enviado para análise com sucesso!' };
  }
}
