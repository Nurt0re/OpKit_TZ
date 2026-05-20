// src/store/tasks.store.ts
// WHY: Tasks store is intentionally separate from auth store — single responsibility.
// WebSocket events call store actions directly from the socket hook,
// keeping the store as the single source of truth for task state.
//
// Optimistic updates pattern:
// - Mutate local state immediately (fast UI)
// - Send API request
// - On error, roll back (not implemented here for brevity, but the pattern is: save
//   previous state before mutation, restore on catch)

import { create } from 'zustand';
import { Task, TaskStatus } from '../types';
import { tasksApi, CreateTaskInput } from '../api/tasks.api';

interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<void>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  editTask: (id: string, title: string, description?: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Called by WebSocket hook — these update state without making API calls
  handleTaskCreated: (task: Task) => void;
  handleTaskUpdated: (task: Task) => void;
  handleTaskDeleted: (taskId: string) => void;
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await tasksApi.getAll();
      set({ tasks, isLoading: false });
    } catch {
      set({ error: 'Failed to load tasks', isLoading: false });
    }
  },

  createTask: async (input) => {
    // WHY: We don't optimistically add the task here because the server
    // will broadcast it via WebSocket, and handleTaskCreated will add it.
    // This prevents duplicates and keeps WebSocket as the sync mechanism.
    await tasksApi.create(input);
  },

  updateTaskStatus: async (id, status) => {
    // Optimistic update — immediately reflect change in UI
    const prev = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));

    try {
      await tasksApi.update(id, { status });
      // Server will broadcast the update; handleTaskUpdated will sync any server-side changes
    } catch {
      // Rollback on failure
      set({ tasks: prev, error: 'Failed to update task status' });
    }
  },

  editTask: async (id, title, description) => {
    const prev = get().tasks;
    // Optimistic update — immediately reflect changes in UI
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, title, description: description || t.description } : t
      ),
    }));

    try {
      await tasksApi.update(id, { title, description });
      // Server will broadcast the update; handleTaskUpdated will sync any server-side changes
    } catch {
      // Rollback on failure
      set({ tasks: prev, error: 'Failed to update task' });
    }
  },

  deleteTask: async (id) => {
    const prev = get().tasks;
    // Optimistic remove
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));

    try {
      await tasksApi.remove(id);
    } catch {
      set({ tasks: prev, error: 'Failed to delete task' });
    }
  },

  // WHY: Idempotent handlers — safe to call multiple times with same data.
  // If we already have the task (from optimistic update), we replace it with server truth.

  handleTaskCreated: (task) => {
    set((state) => {
      const exists = state.tasks.some((t) => t.id === task.id);
      if (exists) return state; // already added (e.g. by the creator via optimistic update)
      return { tasks: [task, ...state.tasks] };
    });
  },

  handleTaskUpdated: (task) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    }));
  },

  handleTaskDeleted: (taskId) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== taskId),
    }));
  },
}));
