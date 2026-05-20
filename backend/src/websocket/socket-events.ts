// src/websocket/socket-events.ts
// WHY: Centralizing event names as a const object prevents typos
// and makes "find all usages" trivial. Both backend and frontend
// should use this same contract (copy to shared/ or use a monorepo package).

import { Task } from '@prisma/client';

export const SOCKET_EVENTS = {
  TASK_CREATED: 'task:created',
  TASK_UPDATED: 'task:updated',
  TASK_DELETED: 'task:deleted',
} as const;

export type SocketEvent = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

export interface TaskCreatedPayload {
  task: Task;
  timestamp: string;
}

export interface TaskUpdatedPayload {
  task: Task;
  timestamp: string;
}

export interface TaskDeletedPayload {
  taskId: string;
  userId: string;
  timestamp: string;
}
