import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsOptional } from 'class-validator';

export class UpdateWorkoutsSessionsDto {
  @ApiPropertyOptional({ description: 'Must stay the session group' })
  @IsOptional()
  @IsNumber()
  workoutGroupId?: number;

  @ApiPropertyOptional({ type: Date })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date;
}
