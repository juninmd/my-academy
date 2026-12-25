import { CreateSetLogDto } from '../../exercise-logs/dto/create-exercise-log.dto.js';

/** A set saved with a session follows the same limits as a set logged on its own. */
export class WorkoutSessionSetItemDto extends CreateSetLogDto {}
