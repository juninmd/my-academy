import type { Mock, MockInstance } from 'vitest';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';

const app = {
  useGlobalPipes: vi.fn(),
  enableCors: vi.fn(),
  use: vi.fn(),
  setGlobalPrefix: vi.fn(),
  enableShutdownHooks: vi.fn(),
  listen: vi.fn(),
};
const logger = vi.hoisted(() => ({
  log: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
}));

vi.mock('@nestjs/core', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  NestFactory: { create: vi.fn() },
}));

vi.mock('@nestjs/common', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  Logger: vi.fn(function () {
    return logger;
  }),
}));

vi.mock('@nestjs/swagger', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  SwaggerModule: { createDocument: vi.fn(), setup: vi.fn() },
  DocumentBuilder: vi.fn(function () {
    const builder = {
      setTitle: () => builder,
      setDescription: () => builder,
      setVersion: () => builder,
      addBearerAuth: () => builder,
      build: vi.fn(),
    };
    return builder;
  }),
}));

vi.mock('@scalar/nestjs-api-reference', () => ({ apiReference: vi.fn() }));

const runMain = async () => {
  vi.resetModules();
  await import('./main.js');
};

describe('Main', () => {
  let exit: MockInstance;

  beforeEach(() => {
    (NestFactory.create as Mock).mockResolvedValue(app);
    exit = vi.spyOn(process, 'exit').mockImplementation((() => {}) as any);
  });

  afterEach(() => {
    exit.mockRestore();
    vi.clearAllMocks();
    delete process.env.CORS_ORIGINS;
    vi.unstubAllEnvs();
  });

  it('boots with validation, /api prefix and open CORS by default', async () => {
    await runMain();
    await vi.waitFor(() => expect(app.listen).toHaveBeenCalledWith(9000));
    expect(NestFactory.create).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ bodyParser: false }),
    );
    expect(app.setGlobalPrefix).toHaveBeenCalledWith('api', {
      exclude: ['docs', 'health', 'health/ready'],
    });
    expect(app.enableShutdownHooks).toHaveBeenCalled();
    expect(app.enableCors).toHaveBeenCalledWith(
      expect.objectContaining({ origin: '*', credentials: false }),
    );
  });

  it('restricts CORS to configured origins', async () => {
    process.env.CORS_ORIGINS = 'http://a.io, http://b.io';
    await runMain();
    await vi.waitFor(() =>
      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({
          origin: ['http://a.io', 'http://b.io'],
          credentials: true,
        }),
      ),
    );
  });

  describe('in production', () => {
    beforeEach(() => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('FIREBASE_ENABLED', 'true');
      vi.stubEnv('AUTH_MOC_ENABLED', 'false');
    });

    it('hides the API docs and closes CORS by default', async () => {
      await runMain();
      await vi.waitFor(() => expect(app.listen).toHaveBeenCalled());
      expect(SwaggerModule.setup).not.toHaveBeenCalled();
      expect(app.use).not.toHaveBeenCalled();
      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({ origin: false }),
      );
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining('CORS_ORIGINS'),
      );
    });

    it('opens what the environment asks for', async () => {
      vi.stubEnv('CORS_ORIGINS', 'https://app.example');
      vi.stubEnv('ENABLE_API_DOCS', 'true');
      await runMain();
      await vi.waitFor(() => expect(app.listen).toHaveBeenCalled());
      expect(SwaggerModule.setup).toHaveBeenCalled();
      expect(app.enableCors).toHaveBeenCalledWith(
        expect.objectContaining({ origin: ['https://app.example'] }),
      );
      expect(logger.warn).not.toHaveBeenCalled();
    });
  });

  it('exits with code 1 when bootstrap fails', async () => {
    (NestFactory.create as Mock).mockRejectedValueOnce(new Error('boom'));
    await runMain();
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(1));
  });

  it('logs unexpected errors raised while handling a failed bootstrap', async () => {
    (NestFactory.create as Mock).mockRejectedValueOnce(new Error('boom'));
    logger.error.mockImplementationOnce(() => {
      throw new Error('logger down');
    });
    await runMain();
    await vi.waitFor(() => expect(logger.error).toHaveBeenCalledTimes(2));
  });
});
