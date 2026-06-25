import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IamModule } from './modules/iam/iam.module';
import { RbacModule } from './modules/rbac/rbac.module';
import { VaultModule } from './modules/vault/vault.module';
import { AiGatewayModule } from './modules/ai-gateway/ai-gateway.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { BrainModule } from './modules/brain/brain.module';
import { AuditService } from './modules/audit/audit.service';
import { SettingsService } from './modules/settings/settings.service';
import { SettingsController } from './modules/settings/settings.controller';
import { PrismaService } from './common/prisma.service';
import { MailService } from './modules/mail/mail.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    IamModule,
    RbacModule,
    VaultModule,
    AiGatewayModule,
    IntegrationsModule,
    BrainModule,
  ],
  controllers: [
    SettingsController,
  ],
  providers: [
    PrismaService,
    AuditService,
    SettingsService,
    MailService,
  ],
})
export class AppModule {}
