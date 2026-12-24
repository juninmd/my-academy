import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, ValidateNested } from 'class-validator';
import { CreateWorkoutNestedDto } from '../../workouts/dto/create-workout-nested.dto.js';
import { CreateWorkoutsGroupDto } from './create-workouts-group.dto.js';

/** The app sends back the exercises it loaded, row ids included. */
export class UpdateWorkoutNestedDto extends CreateWorkoutNestedDto {
  @ApiProperty({
    required: false,
    example: 1,
    description: 'Accepted and ignored: saving a plan recreates its exercises',
  })
  @IsOptional()
  @IsInt()
  id?: number;
}

export class UpdateWorkoutsGroupDto extends PartialType(
  OmitType(CreateWorkoutsGroupDto, ['workouts'] as const),
) {
  @ApiProperty({ required: false, type: [UpdateWorkoutNestedDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateWorkoutNestedDto)
  workouts?: UpdateWorkoutNestedDto[];
}
