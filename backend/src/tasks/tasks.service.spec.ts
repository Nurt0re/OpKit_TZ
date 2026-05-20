// src/tasks/tasks.service.spec.ts
// WHY: Unit tests mock dependencies so we test the service in isolation.
// We don't test Prisma or the gateway here — just the service's logic.
// This makes tests fast, deterministic, and focused.

import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
import { TasksGateway } from '../websocket/tasks.gateway';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';

// Minimal mock task for reuse across tests
const mockTask = {
  id: 'task-uuid-1',
  title: 'Test task',
  description: null,
  status: TaskStatus.TODO,
  userId: 'user-uuid-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('TasksService', () => {
  let service: TasksService;
  let prisma: jest.Mocked<Pick<PrismaService, 'task'>>;
  let gateway: jest.Mocked<TasksGateway>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: TasksGateway,
          useValue: {
            emitTaskCreated: jest.fn(),
            emitTaskUpdated: jest.fn(),
            emitTaskDeleted: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get(PrismaService);
    gateway = module.get(TasksGateway);
  });

  describe('findAllByUser', () => {
    it('returns tasks belonging to the user', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValue([mockTask]);

      const result = await service.findAllByUser('user-uuid-1');

      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-uuid-1' },
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('create', () => {
    it('creates a task and emits websocket event', async () => {
      (prisma.task.create as jest.Mock).mockResolvedValue(mockTask);

      const result = await service.create('user-uuid-1', { title: 'Test task' });

      expect(result).toEqual(mockTask);
      expect(gateway.emitTaskCreated).toHaveBeenCalledWith(mockTask);
    });
  });

  describe('update', () => {
    it('throws NotFoundException when task does not exist', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', 'user-uuid-1', { status: TaskStatus.DONE }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when user does not own the task', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValue({
        ...mockTask,
        userId: 'other-user-id',
      });

      await expect(
        service.update(mockTask.id, 'user-uuid-1', { status: TaskStatus.DONE }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('updates task and emits websocket event on success', async () => {
      const updated = { ...mockTask, status: TaskStatus.IN_PROGRESS };
      (prisma.task.findUnique as jest.Mock).mockResolvedValue(mockTask);
      (prisma.task.update as jest.Mock).mockResolvedValue(updated);

      const result = await service.update(mockTask.id, mockTask.userId, {
        status: TaskStatus.IN_PROGRESS,
      });

      expect(result.status).toBe(TaskStatus.IN_PROGRESS);
      expect(gateway.emitTaskUpdated).toHaveBeenCalledWith(updated);
    });
  });

  describe('remove', () => {
    it('deletes task and emits websocket event', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValue(mockTask);
      (prisma.task.delete as jest.Mock).mockResolvedValue(mockTask);

      await service.remove(mockTask.id, mockTask.userId);

      expect(prisma.task.delete).toHaveBeenCalledWith({ where: { id: mockTask.id } });
      expect(gateway.emitTaskDeleted).toHaveBeenCalledWith(mockTask.id, mockTask.userId);
    });
  });
});
