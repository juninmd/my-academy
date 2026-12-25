import { INestApplication, Logger, ValidationPipe } from '@nestjs/common';

/** HTTP pipeline shared by the server bootstrap and the e2e suites. */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.setGlobalPrefix('api', { exclude: ['docs', 'health', 'health/ready'] });

  const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && allowedOrigins.length === 0) {
    new Logger('CORS').warn(
      'CORS_ORIGINS is empty: browsers on other sites cannot call this API',
    );
  }

  app.enableCors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : !isProduction && '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: allowedOrigins.length > 0,
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });
}
