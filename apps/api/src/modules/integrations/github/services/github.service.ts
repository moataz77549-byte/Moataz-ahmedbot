import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma.service';
import { VaultService } from '../../../vault/vault.service';
import { Octokit } from '@octokit/rest';
import { CreateGithubIntegrationDto, GithubTokenType } from '../dto/github.dto';

@Injectable()
export class GithubService {
  constructor(
    private prisma: PrismaService,
    private vault: VaultService,
  ) {}

  private async getOctokit(integrationId: string) {
    const integration = await this.prisma.githubIntegration.findUnique({
      where: { id: integrationId },
    });

    if (!integration) {
      throw new NotFoundException('GitHub integration not found');
    }

    const decryptedToken = await this.vault.decrypt(integration.accessToken);
    return new Octokit({ auth: decryptedToken });
  }

  async createIntegration(userId: string, dto: CreateGithubIntegrationDto) {
    const encryptedToken = await this.vault.encrypt(dto.accessToken);
    
    // Validate token by fetching user info
    const octokit = new Octokit({ auth: dto.accessToken });
    try {
      const { data: user } = await octokit.users.getAuthenticated();
      
      return this.prisma.githubIntegration.create({
        data: {
          userId,
          accessToken: encryptedToken,
          tokenType: dto.tokenType || GithubTokenType.OAUTH,
          githubUserId: user.id.toString(),
          username: user.login,
          avatarUrl: user.avatar_url,
        },
      });
    } catch (error) {
      throw new BadRequestException('Invalid GitHub token');
    }
  }

  async listRepositories(integrationId: string) {
    const octokit = await this.getOctokit(integrationId);
    const { data: repos } = await octokit.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
    });
    return repos;
  }

  async getBranches(integrationId: string, owner: string, repo: string) {
    const octokit = await await this.getOctokit(integrationId);
    const { data: branches } = await octokit.repos.listBranches({
      owner,
      repo,
    });
    return branches;
  }

  async createPullRequest(integrationId: string, owner: string, repo: string, title: string, head: string, base: string, body?: string) {
    const octokit = await this.getOctokit(integrationId);
    const { data: pr } = await octokit.pulls.create({
      owner,
      repo,
      title,
      head,
      base,
      body,
    });
    return pr;
  }

  async createIssue(integrationId: string, owner: string, repo: string, title: string, body?: string, labels?: string[]) {
    const octokit = await this.getOctokit(integrationId);
    const { data: issue } = await octokit.issues.create({
      owner,
      repo,
      title,
      body,
      labels,
    });
    return issue;
  }

  async triggerWorkflow(integrationId: string, owner: string, repo: string, workflowId: string, ref: string, inputs?: any) {
    const octokit = await this.getOctokit(integrationId);
    await octokit.actions.createWorkflowDispatch({
      owner,
      repo,
      workflow_id: workflowId,
      ref,
      inputs,
    });
    return { success: true };
  }
}
