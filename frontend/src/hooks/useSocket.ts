// src/hooks/useSocket.ts
// WHY: Isolating socket lifecycle in a hook prevents memory leaks and duplicate connections.
// The hook connects when the user is authenticated and disconnects on logout/unmount.
//
// Critical design decisions:
// 1. One socket instance per authenticated session — not per component
// 2. Socket connects only when we have a token (no anonymous connections)
// 3. All event handlers are cleaned up on disconnect/unmount
// 4. The hook updates the Zustand store directly — no prop drilling needed

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useTasksStore } from '../store/tasks.store';
import { useAuthStore } from '../store/auth.store';
import {
  SOCKET_EVENTS,
  TaskCreatedPayload,
  TaskUpdatedPayload,
  TaskDeletedPayload,
} from '../types';

const SOCKET_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export function useSocket(): void {
  const socketRef = useRef<Socket | null>(null);
  const { isAuthenticated, accessToken } = useAuthStore();
  const { handleTaskCreated, handleTaskUpdated, handleTaskDeleted } = useTasksStore();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      // If user logged out mid-session, disconnect any existing socket
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // WHY: We pass the JWT in auth.token so the backend can potentially
    // verify it at the gateway level (not implemented here but common in production).
    // For now it identifies the client for room-based features.
    const socket = io(`${SOCKET_URL}/tasks`, {
      auth: { token: accessToken },
      // WHY: transports array — WebSocket first, fallback to polling.
      // Polling fallback handles proxies/load balancers that don't support WS upgrade.
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.debug('[Socket] Connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.debug('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
    });

    // WHY: Each handler updates Zustand store. The store is the single source of truth —
    // components re-render automatically via Zustand subscriptions.
    socket.on(SOCKET_EVENTS.TASK_CREATED, ({ task }: TaskCreatedPayload) => {
      handleTaskCreated(task);
    });

    socket.on(SOCKET_EVENTS.TASK_UPDATED, ({ task }: TaskUpdatedPayload) => {
      handleTaskUpdated(task);
    });

    socket.on(SOCKET_EVENTS.TASK_DELETED, ({ taskId }: TaskDeletedPayload) => {
      handleTaskDeleted(taskId);
    });

    // WHY: Cleanup is critical — React Strict Mode mounts twice in development.
    // Without cleanup, you'd accumulate duplicate event listeners.
    return () => {
      socket.off(SOCKET_EVENTS.TASK_CREATED);
      socket.off(SOCKET_EVENTS.TASK_UPDATED);
      socket.off(SOCKET_EVENTS.TASK_DELETED);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, accessToken, handleTaskCreated, handleTaskUpdated, handleTaskDeleted]);
}
