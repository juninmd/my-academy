import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';

const TIMEOUT_MS = 2000;

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prismaService: PrismaService) {}

  /** Can this instance answer real requests? Not without the database. */
  async assertReady(): Promise<void> {
    let timer: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.prismaService.$queryRaw`SELECT 1`,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error(`no answer in ${TIMEOUT_MS} ms`)),
            TIMEOUT_MS,
          );
        }),
      ]);
    } catch (error: any) {
      // The reason stays in the log: this route is public.
      this.logger.error(
        `Database is not ready: ${error.code ?? error.message}`,
      );
      throw new ServiceUnavailableException({ status: 'error', db: 'down' });
    } finally {
      clearTimeout(timer);
    }
  }
}
