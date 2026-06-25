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
// New AI OS modules
import { ErrorsModule } from './modules/errors/errors.module';
import { RouterModule } from './modules/router/router.module';
import { ToolsModule } from './modules/tools/tools.module';
import { AgentsModule } from './modules/agents/agents.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ObservabilityModule } from './modules/observability/observability.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { SandboxModule } from './modules/sandbox/sandbox.module';
import { FilesModule } from './modules/files/files.module';
import { MemoryModule } from './modules/memory/memory.module';
import { SupabaseModule } from './modules/supabase/supabase.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Existing modules (preserved)
    IamModule,
    RbacModule,
    VaultModule,
    AiGatewayModule,
    IntegrationsModule,
    BrainModule,
    // New AI OS capabilities
    ErrorsModule,
    RouterModule,
    ToolsModule,
    AgentsModule,
    TasksModule,
    AnalyticsModule,
    ObservabilityModule,
    TemplatesModule,
    SandboxModule,
    FilesModule,
    MemoryModule,
    SupabaseModule,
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

