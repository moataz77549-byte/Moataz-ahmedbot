import { Controller, Post, Get, Body, Param, UseGuards, Query } from '@nestjs/common';
import { RailwayService } from '../services/railway.service';
import { JwtAuthGuard } from '../../../iam/guards/jwt-auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { CreateRailwayIntegrationDto, UpdateRailwayVariablesDto } from '../dto/railway.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Integrations - Railway')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('integrations/railway')
export class RailwayController {
  constructor(private readonly railwayService: RailwayService) {}

  @Post('setup')
  @ApiOperation({ summary: 'Setup Railway integration' })
  async setup(@CurrentUser('id') userId: string, @Body() dto: CreateRailwayIntegrationDto) {
    return this.railwayService.createIntegration(userId, dto);
  }

  @Get(':id/projects')
  @ApiOperation({ summary: 'List Railway projects' })
  async listProjects(@Param('id') id: string) {
    return this.railwayService.listProjects(id);
  }

  @Get(':id/projects/:projectId/services')
  @ApiOperation({ summary: 'List project services' })
  async listServices(@Param('id') id: string, @Param('projectId') projectId: string) {
    return this.railwayService.getProjectServices(id, projectId);
  }

  @Get(':id/services/:serviceId/deployments')
  @ApiOperation({ summary: 'List service deployments' })
  async listDeployments(@Param('id') id: string, @Param('serviceId') serviceId: string) {
    return this.railwayService.getServiceDeployments(id, serviceId);
  }

  @Post(':id/variables')
  @ApiOperation({ summary: 'Update service variables' })
  async updateVars(
    @Param('id') id: string,
    @Query('environmentId') environmentId: string,
    @Body() dto: UpdateRailwayVariablesDto
  ) {
    return this.railwayService.updateVariables(id, dto.serviceId, environmentId, dto.variables);
  }
}
