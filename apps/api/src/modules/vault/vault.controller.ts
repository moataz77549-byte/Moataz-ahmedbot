import { Controller, Post, Get, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { VaultService } from './vault.service';
import { JwtAuthGuard } from '../iam/strategies/jwt-auth.guard'; // Assuming this exists or will be created
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Vault')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('vault')
export class VaultController {
  constructor(private readonly vaultService: VaultService) {}

  @Post()
  @ApiOperation({ summary: 'Store a new secret' })
  create(@Req() req, @Body() dto: { key: string; value: string; description?: string }) {
    return this.vaultService.storeSecret(req.user.sub, dto.key, dto.value, dto.description);
  }

  @Get()
  @ApiOperation({ summary: 'List all secrets (without values)' })
  findAll(@Req() req) {
    return this.vaultService.listSecrets(req.user.sub);
  }

  @Get(':key')
  @ApiOperation({ summary: 'Get a specific secret value' })
  findOne(@Req() req, @Param('key') key: string) {
    return this.vaultService.getSecret(req.user.sub, key);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a secret' })
  remove(@Req() req, @Param('id') id: string) {
    return this.vaultService.deleteSecret(req.user.sub, id);
  }
}
