import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../common/prisma.service';
import { VaultService } from '../../../vault/vault.service';
import axios from 'axios';
import { CreateRailwayIntegrationDto } from '../dto/railway.dto';

@Injectable()
export class RailwayService {
  private readonly apiUrl = 'https://backboard.railway.app/graphql/v2';

  constructor(
    private prisma: PrismaService,
    private vault: VaultService,
  ) {}

  private async getHeaders(integrationId: string) {
    const integration = await this.prisma.railwayIntegration.findUnique({
      where: { id: integrationId },
    });

    if (!integration) {
      throw new NotFoundException('Railway integration not found');
    }

    const decryptedToken = await this.vault.decrypt(integration.apiToken);
    return {
      Authorization: `Bearer ${decryptedToken}`,
      'Content-Type': 'application/json',
    };
  }

  async createIntegration(userId: string, dto: CreateRailwayIntegrationDto) {
    const encryptedToken = await this.vault.encrypt(dto.apiToken);
    
    // Validate token by fetching projects
    try {
      await axios.post(this.apiUrl, {
        query: '{ projects { edges { node { id name } } } }'
      }, {
        headers: { Authorization: `Bearer ${dto.apiToken}` }
      });

      return this.prisma.railwayIntegration.create({
        data: {
          userId,
          apiToken: encryptedToken,
        },
      });
    } catch (error) {
      throw new BadRequestException('Invalid Railway API token');
    }
  }

  async listProjects(integrationId: string) {
    const headers = await this.getHeaders(integrationId);
    const query = `
      query {
        projects {
          edges {
            node {
              id
              name
              description
              createdAt
            }
          }
        }
      }
    `;
    const response = await axios.post(this.apiUrl, { query }, { headers });
    return response.data.data.projects.edges.map(e => e.node);
  }

  async getProjectServices(integrationId: string, projectId: string) {
    const headers = await this.getHeaders(integrationId);
    const query = `
      query {
        project(id: "${projectId}") {
          services {
            edges {
              node {
                id
                name
                createdAt
              }
            }
          }
        }
      }
    `;
    const response = await axios.post(this.apiUrl, { query }, { headers });
    return response.data.data.project.services.edges.map(e => e.node);
  }

  async getServiceDeployments(integrationId: string, serviceId: string) {
    const headers = await this.getHeaders(integrationId);
    const query = `
      query {
        service(id: "${serviceId}") {
          deployments {
            edges {
              node {
                id
                status
                createdAt
              }
            }
          }
        }
      }
    `;
    const response = await axios.post(this.apiUrl, { query }, { headers });
    return response.data.data.service.deployments.edges.map(e => e.node);
  }

  async updateVariables(integrationId: string, serviceId: string, environmentId: string, variables: Record<string, string>) {
    const headers = await this.getHeaders(integrationId);
    const query = `
      mutation variableUpsert($serviceId: String!, $environmentId: String!, $variables: JSON!) {
        variableUpsert(serviceId: $serviceId, environmentId: $environmentId, variables: $variables)
      }
    `;
    const response = await axios.post(this.apiUrl, { 
      query,
      variables: { serviceId, environmentId, variables }
    }, { headers });
    return response.data.data;
  }
}
