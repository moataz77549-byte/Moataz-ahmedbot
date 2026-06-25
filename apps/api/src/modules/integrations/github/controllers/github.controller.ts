import { Controller, Post, Get, Body, Param, UseGuards, Query } from '@nestjs/common';
import { GithubService } from '../services/github.service';
import { JwtAuthGuard } from '../../../iam/guards/jwt-auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { CreateGithubIntegrationDto, CreatePullRequestDto, CreateIssueDto } from '../dto/github.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Integrations - GitHub')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('integrations/github')
export class GithubController {
  constructor(private readonly githubService: GithubService) {}

  @Post('setup')
  @ApiOperation({ summary: 'Setup GitHub integration' })
  async setup(@CurrentUser('id') userId: string, @Body() dto: CreateGithubIntegrationDto) {
    return this.githubService.createIntegration(userId, dto);
  }

  @Get(':id/repos')
  @ApiOperation({ summary: 'List GitHub repositories' })
  async listRepos(@Param('id') id: string) {
    return this.githubService.listRepositories(id);
  }

  @Get(':id/branches')
  @ApiOperation({ summary: 'List repository branches' })
  async listBranches(
    @Param('id') id: string,
    @Query('owner') owner: string,
    @Query('repo') repo: string,
  ) {
    return this.githubService.getBranches(id, owner, repo);
  }

  @Post(':id/pulls')
  @ApiOperation({ summary: 'Create a pull request' })
  async createPR(@Param('id') id: string, @Body() dto: CreatePullRequestDto) {
    return this.githubService.createPullRequest(id, dto.owner, dto.repo, dto.title, dto.head, dto.base, dto.body);
  }

  @Post(':id/issues')
  @ApiOperation({ summary: 'Create an issue' })
  async createIssue(@Param('id') id: string, @Body() dto: CreateIssueDto) {
    return this.githubService.createIssue(id, dto.owner, dto.repo, dto.title, dto.body, dto.labels);
  }
}
