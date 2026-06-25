import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  AgentType,
  AgentDefinition,
  AgentPermission,
  AGENT_DEFINITIONS,
} from './agent.types';
import { ErrorTrackerService } from '../errors/error-tracker.service';
import { ErrorCode } from '../../common/types/api-response.types';

@Injectable()
export class AgentRegistryService {
  private readonly logger = new Logger(AgentRegistryService.name);
  private agents = new Map<AgentType, AgentDefinition>();

  constructor(private errorTracker: ErrorTrackerService) {
    // Register all built-in agents
    for (const [type, definition] of Object.entries(AGENT_DEFINITIONS)) {
      this.agents.set(type as AgentType, definition);
      this.logger.log(`Agent registered: ${definition.name}`);
    }
  }

  getAgent(type: AgentType): AgentDefinition {
    const agent = this.agents.get(type);
    if (!agent) {
      throw new NotFoundException(`Agent type '${type}' not found`);
    }
    return agent;
  }

  getAllAgents(): AgentDefinition[] {
    return Array.from(this.agents.values());
  }

  hasPermission(agentType: AgentType, permission: AgentPermission): boolean {
    const agent = this.agents.get(agentType);
    return agent?.permissions.includes(permission) ?? false;
  }

  checkPermission(agentType: AgentType, permission: AgentPermission, userId?: string): void {
    if (!this.hasPermission(agentType, permission)) {
      this.errorTracker.track({
        userId,
        errorCode: ErrorCode.AGENT_PERMISSION_DENIED,
        message: `Agent '${agentType}' does not have permission: ${permission}`,
        retryable: false,
      });
      throw new Error(`Agent '${agentType}' is not permitted to: ${permission}`);
    }
  }

  register(definition: AgentDefinition): void {
    this.agents.set(definition.type, definition);
    this.logger.log(`Custom agent registered: ${definition.name}`);
  }
}
