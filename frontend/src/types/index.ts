// src/types/index.ts
// WHY: Domain types live here — they mirror Prisma models but are independent of the backend.
// If the API shape changes, we update here, not hunt across components.

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// Socket event payloads — must match backend socket-events.ts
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

// Status transition order enforced at type level
export const STATUS_ORDER: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

export function getNextStatus(current: TaskStatus): TaskStatus | null {
  const idx = STATUS_ORDER.indexOf(current);
  return idx < STATUS_ORDER.length - 1 ? STATUS_ORDER[idx + 1] : null;
}

export function getAllStatusOptions(current: TaskStatus): TaskStatus[] {
  return STATUS_ORDER.filter((s) => s !== current);
}
