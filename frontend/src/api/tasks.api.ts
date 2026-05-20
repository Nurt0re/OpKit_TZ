// src/api/tasks.api.ts
import { apiClient } from './client';
import { Task, TaskStatus } from '../types';

export interface CreateTaskInput {
  title: string;
  description?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
}

export const tasksApi = {
  getAll: () => apiClient.get<Task[]>('/tasks').then((r) => r.data),

  create: (data: CreateTaskInput) =>
    apiClient.post<Task>('/tasks', data).then((r) => r.data),

  update: (id: string, data: UpdateTaskInput) =>
    apiClient.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),

  remove: (id: string) => apiClient.delete(`/tasks/${id}`),
};
