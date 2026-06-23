import { Global, Module } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { EmailService } from './email.service';

@Global()
@Module({
  providers: [WhatsappService, EmailService],
  exports: [WhatsappService, EmailService],
})
export class NotificationsModule {}
