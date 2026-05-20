// src/tasks/tasks.service.ts
// WHY: Service owns all data access and business rules.
// It emits WebSocket events directly after mutations — this is intentional.
// Alternative: use event emitters or a message queue for decoupling.
// For this scale, direct emission is simpler and equally correct.

import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TasksGateway } from '../websocket/tasks.gateway';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    // WHY: Circular dependency risk — TasksService → TasksGateway.
    // Avoid: TasksGateway → TasksService (would create a cycle).
    // The gateway only sends events; it doesn't call service methods.
    private readonly tasksGateway: TasksGateway,
  ) {}

  async findAllByUser(userId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateTaskDto): Promise<Task> {
    const task = await this.prisma.task.create({
      data: { ...dto, userId },
    });

    // Broadcast to all connected clients so other tabs see the new task
    this.tasksGateway.emitTaskCreated(task);
    return task;
  }

  async update(taskId: string, userId: string, dto: UpdateTaskDto): Promise<Task> {
    await this.assertOwnership(taskId, userId);

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: dto,
    });

    // WHY: We broadcast the full updated task, not just the diff.
    // Clients replace their local copy — simpler than patch-merging.
    this.tasksGateway.emitTaskUpdated(updated);
    return updated;
  }

  async remove(taskId: string, userId: string): Promise<void> {
    await this.assertOwnership(taskId, userId);

    await this.prisma.task.delete({ where: { id: taskId } });

    // Clients use the taskId to remove it from local state
    this.tasksGateway.emitTaskDeleted(taskId, userId);
  }

  // WHY: Ownership check is extracted to a private method to avoid
  // duplicating the pattern across update/delete. It's not in a guard
  // because it requires DB access and depends on dynamic route params.
  private async assertOwnership(taskId: string, userId: string): Promise<void> {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found`);
    }

    if (task.userId !== userId) {
      // WHY: 403 not 404 — if the task exists but isn't theirs, don't pretend it doesn't exist.
      // Both are defensible; 403 is more transparent in internal/trusted systems.
      throw new ForbiddenException('You do not own this task');
    }
  }
}
