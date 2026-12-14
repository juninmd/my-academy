import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateTelegramPreferencesDto {
  @ApiPropertyOptional({ description: 'A student finished a workout' })
  @IsOptional()
  @IsBoolean()
  notifyStudentWorkouts?: boolean;

  @ApiPropertyOptional({ description: 'A student has not trained for 5+ days' })
  @IsOptional()
  @IsBoolean()
  notifyInactiveStudents?: boolean;

  @ApiPropertyOptional({ description: 'A gym membership payment is overdue' })
  @IsOptional()
  @IsBoolean()
  notifyOverduePayments?: boolean;
}
