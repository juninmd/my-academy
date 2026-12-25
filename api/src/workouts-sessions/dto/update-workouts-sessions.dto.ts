import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional } from 'class-validator';
import { IsReasonableDate } from '../../validation/is-reasonable-date.js';

export class UpdateWorkoutsSessionsDto {
  @ApiPropertyOptional({ description: 'Must stay the session group' })
  @IsOptional()
  @IsNumber()
  workoutGroupId?: number;

  @ApiPropertyOptional({ type: Date })
  @IsOptional()
  @IsDate()
  @IsReasonableDate()
  @Type(() => Date)
  date?: Date;
}
