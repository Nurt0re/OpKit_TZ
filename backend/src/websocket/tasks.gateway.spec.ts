// src/websocket/tasks.gateway.spec.ts
// WHY: Gateway tests verify emission logic — we mock the server and assert
// that the correct event names and payloads are broadcast.

import { Test, TestingModule } from '@nestjs/testing';
import { TasksGateway } from './tasks.gateway';
import { TaskStatus } from '@prisma/client';
import { SOCKET_EVENTS } from './socket-events';
import { Server } from 'socket.io';

const mockTask = {
  id: 'task-uuid-1',
  title: 'Test',
  description: null,
  status: TaskStatus.TODO,
  userId: 'user-uuid-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('TasksGateway', () => {
  let gateway: TasksGateway;
  let mockServer: { emit: jest.Mock; sockets: { size: number } };

  beforeEach(async () => {
    mockServer = { emit: jest.fn(), sockets: { size: 1 } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksGateway],
    }).compile();

    gateway = module.get<TasksGateway>(TasksGateway);
    // Inject mock server — NestJS sets this via @WebSocketServer()
    (gateway as unknown as { server: typeof mockServer }).server = mockServer;
  });

  it('emits task:created with full task payload', () => {
    gateway.emitTaskCreated(mockTask);

    expect(mockServer.emit).toHaveBeenCalledWith(
      SOCKET_EVENTS.TASK_CREATED,
      expect.objectContaining({ task: mockTask, timestamp: expect.any(String) }),
    );
  });

  it('emits task:updated with updated task', () => {
    const updated = { ...mockTask, status: TaskStatus.DONE };
    gateway.emitTaskUpdated(updated);

    expect(mockServer.emit).toHaveBeenCalledWith(
      SOCKET_EVENTS.TASK_UPDATED,
      expect.objectContaining({ task: updated }),
    );
  });

  it('emits task:deleted with taskId and userId', () => {
    gateway.emitTaskDeleted('task-uuid-1', 'user-uuid-1');

    expect(mockServer.emit).toHaveBeenCalledWith(
      SOCKET_EVENTS.TASK_DELETED,
      expect.objectContaining({ taskId: 'task-uuid-1', userId: 'user-uuid-1' }),
    );
  });
});
