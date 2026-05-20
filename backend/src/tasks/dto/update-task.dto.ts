// src/tasks/dto/update-task.dto.ts
// WHY: PartialType makes all fields from CreateTaskDto optional automatically.
// We add status separately since it's not part of creation.
// This avoids manually duplicating fields with Optional decorators.

import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { TaskStatus } from '@prisma/client';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: `Status must be one of: ${Object.values(TaskStatus).join(', ')}`,
  })
  status?: TaskStatus;
}
