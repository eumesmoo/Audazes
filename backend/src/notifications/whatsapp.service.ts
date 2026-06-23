import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Client, LocalAuth } from 'whatsapp-web.js';
const qrcode = require('qrcode-terminal');

@Injectable()
export class WhatsappService implements OnModuleInit {
  private client: Client;
  private readonly logger = new Logger(WhatsappService.name);
  private isReady = false;

  constructor() {
    this.client = new Client({
      authStrategy: new LocalAuth(),
      puppeteer: {
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
      }
    });

    this.client.on('qr', (qr) => {
      this.logger.warn('ATENÇÃO: Leia o QR Code abaixo com o WhatsApp do Quartel para iniciar o Bot:');
      qrcode.generate(qr, { small: true });
    });

    this.client.on('ready', () => {
      this.isReady = true;
      this.logger.log('WhatsApp Bot Conectado e Pronto para enviar notificações!');
    });

    this.client.on('auth_failure', (msg) => {
      this.logger.error('Falha na autenticação do WhatsApp:', msg);
    });
  }

  async onModuleInit() {
    this.logger.log('Inicializando cliente WhatsApp...');
    try {
      await this.client.initialize();
    } catch (err) {
      this.logger.error('Erro ao inicializar WhatsApp:', err);
    }
  }

  async sendMessage(telefoneOriginal: string, message: string) {
    if (!this.isReady) {
      this.logger.warn(`Bot do WhatsApp offline. Mensagem para ${telefoneOriginal} ignorada.`);
      return false;
    }

    try {
      // Formatação básica para o WhatsApp:
      // Remove tudo que não for número e assume DDD local se não tiver DDI
      let telefoneLimpo = telefoneOriginal.replace(/\D/g, '');
      
      if (telefoneLimpo.length === 11) {
        // Formato BR (DDD + 9 + Número)
        telefoneLimpo = `55${telefoneLimpo}`;
      } else if (telefoneLimpo.length === 10) {
        // Formato BR antigo sem o 9
        telefoneLimpo = `55${telefoneLimpo}`;
      }

      const chatId = `${telefoneLimpo}@c.us`;
      await this.client.sendMessage(chatId, message);
      this.logger.log(`Mensagem de Zap enviada para ${telefoneOriginal}`);
      return true;
    } catch (error) {
      this.logger.error(`Erro ao enviar Zap para ${telefoneOriginal}:`, error);
      return false;
    }
  }
}
