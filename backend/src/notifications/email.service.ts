import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor() {
    // Para fins de MVP sem custos, vamos configurar um SMTP mock/sandbox (Ethereal)
    // Em produção, isso seria configurado com as credenciais reais do Gmail/Outlook do CBMRO.
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'mattie.bartoletti38@ethereal.email',
        pass: 'Hw6U9vW2Zt3qZ8XN4V'
      }
    });
  }

  async sendEmail(to: string, subject: string, html: string) {
    try {
      const info = await this.transporter.sendMail({
        from: '"Comando Audazes" <comando@audazes.cbmro.gov.br>',
        to,
        subject,
        html,
      });
      this.logger.log(`E-mail enviado com sucesso para ${to}. Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    } catch (error) {
      this.logger.error(`Erro ao enviar e-mail para ${to}:`, error);
    }
  }
}
