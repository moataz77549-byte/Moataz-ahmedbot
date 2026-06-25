export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';

export interface Task {
  id: string;
  type: string;
  payload: Record<string, any>;
  userId: string;
  priority: TaskPriority;
  status: TaskStatus;
  retries: number;
  maxRetries: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  result?: any;
  error?: string;
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  normal: 2,
  low: 1,
};

export const QUEUE_KEYS = {
  PENDING: 'tasks:queue:pending',
  RUNNING: 'tasks:running',
  COMPLETED: 'tasks:completed',
  FAILED: 'tasks:failed',
} as const;
