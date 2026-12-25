import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { WorkoutSessionSetItemDto } from './workout-session-set-item.dto.js';

export class WorkoutSessionItemDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  exerciseId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiPropertyOptional({ type: [WorkoutSessionSetItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => WorkoutSessionSetItemDto)
  sets?: WorkoutSessionSetItemDto[];
}
