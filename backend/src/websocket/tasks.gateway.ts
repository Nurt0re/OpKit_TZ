// src/websocket/tasks.gateway.ts
// WHY: The gateway is a thin broadcast layer — it does NOT query the DB.
// REST is source of truth for mutations; WebSocket only propagates results.
//
// Architecture decision: we broadcast to ALL connected clients, not per-user rooms.
// Trade-off: simpler code vs. slightly more data sent.
// For production with multi-tenant data, switch to user-specific rooms:
//   this.server.to(`user:${task.userId}`).emit(...)
//
// Socket lifecycle:
//   Client connects → handleConnection fires
//   Client disconnects (tab close, network loss) → handleDisconnect fires
//   NestJS handles reconnection automatically via Socket.IO built-in retry

import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { Task } from '@prisma/client';
import {
  TaskCreatedPayload,
  TaskUpdatedPayload,
  TaskDeletedPayload,
  SOCKET_EVENTS,
} from './socket-events';

// WHY: cors here mirrors the HTTP CORS config in main.ts.
// Without this, browser clients will be blocked by the browser's WS handshake check.
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    credentials: true,
  },
  // WHY: Separate namespace keeps WebSocket traffic logically isolated
  // and makes it easy to add more namespaces later (e.g., /notifications).
  namespace: '/tasks',
})
export class TasksGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private readonly server: Server;

  private readonly logger = new Logger(TasksGateway.name);
  private connectedClients = new Set<string>();

  afterInit(_server: Server): void {
    this.logger.log('WebSocket Gateway initialized on namespace /tasks');
  }

  handleConnection(client: Socket): void {
    this.connectedClients.add(client.id);
    this.logger.debug(`Client connected: ${client.id} (total: ${this.getClientCount()})`);
  }

  handleDisconnect(client: Socket): void {
    this.connectedClients.delete(client.id);
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  // WHY: These emit methods are called by TasksService after successful DB mutations.
  // Keeping them here (not in the service) preserves the service's independence
  // from WebSocket infrastructure — the service just calls a clear API.

  emitTaskCreated(task: Task): void {
    const payload: TaskCreatedPayload = {
      task,
      timestamp: new Date().toISOString(),
    };
    this.server.emit(SOCKET_EVENTS.TASK_CREATED, payload);
  }

  emitTaskUpdated(task: Task): void {
    const payload: TaskUpdatedPayload = {
      task,
      timestamp: new Date().toISOString(),
    };
    this.server.emit(SOCKET_EVENTS.TASK_UPDATED, payload);
  }

  emitTaskDeleted(taskId: string, userId: string): void {
    const payload: TaskDeletedPayload = {
      taskId,
      userId,
      timestamp: new Date().toISOString(),
    };
    this.server.emit(SOCKET_EVENTS.TASK_DELETED, payload);
  }

  private getClientCount(): number {
    return this.connectedClients.size;
  }
}
