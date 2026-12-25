import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsOptional,
  IsNumber,
  IsDate,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { IsReasonableDate } from '../../validation/is-reasonable-date.js';
import { WorkoutSessionItemDto } from './workout-session-item.dto.js';

export class CreateWorkoutsSessionsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  readonly id?: number;

  @ApiProperty({ required: true, description: 'Treino' })
  @IsInt()
  @Min(1)
  readonly workoutGroupId: number;

  @ApiProperty({
    type: Date,
    default: new Date(),
  })
  @IsDate()
  @IsReasonableDate()
  @Type(() => Date)
  readonly date: Date;

  @ApiPropertyOptional({ type: [WorkoutSessionItemDto] })
  @IsArray()
  @ArrayMaxSize(50)
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => WorkoutSessionItemDto)
  readonly workouts?: WorkoutSessionItemDto[];
}
