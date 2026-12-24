import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDate,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { IsReasonableDate } from '../../validation/is-reasonable-date.js';

/** normal, warmup, dropset, failure and restpause (rest-pause: short rests inside one set). */
export const SET_TYPES = [
  'normal',
  'warmup',
  'dropset',
  'failure',
  'restpause',
] as const;

export class CreateSetLogDto {
  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(1000)
  reps: number;

  @ApiProperty()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(2000)
  weight: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  rpe?: number;

  @ApiProperty({ required: false, enum: SET_TYPES })
  @IsOptional()
  @IsIn(SET_TYPES)
  type?: (typeof SET_TYPES)[number];
}

export class CreateExerciseLogDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  exerciseId: number;

  @ApiProperty({ type: Date })
  @Type(() => Date)
  @IsDate()
  @IsReasonableDate()
  date: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @ApiProperty({ type: [CreateSetLogDto] })
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => CreateSetLogDto)
  sets: CreateSetLogDto[];
}
