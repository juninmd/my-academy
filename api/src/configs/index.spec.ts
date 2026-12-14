describe('Config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should load config with all env vars and replace newlines in private key', async () => {
    process.env.SA_TYPE = 'service_account';
    process.env.SA_PROJECT_ID = 'project-id';
    process.env.SA_PRIVATE_KEY_ID = 'key-id';
    process.env.SA_PRIVATE_KEY = 'begin\\nend';
    process.env.SA_CLIENT_EMAIL = 'email@example.com';
    process.env.SA_CLIENT_ID = 'client-id';
    process.env.SA_AUTH_URI = 'auth-uri';
    process.env.SA_TOKEN_URI = 'token-uri';
    process.env.SA_AUTH_PROVIDER = 'provider';
    process.env.SA_CLIENT_X509 = 'cert-url';
    process.env.AUTH_MOC_ENABLED = 'true';
    process.env.AUTH_MOC_TOKEN = 'token';
    process.env.AUTH_MOC_JSON = '{}';
    process.env.TELEGRAM_TOKEN = 'telegram-token';

    const { default: config } = await import('./index.js');

    expect(config.serviceAccount).toEqual({
      type: 'service_account',
      projectId: 'project-id',
      privateKeyId: 'key-id',
      privateKey: 'begin\nend',
      clientEmail: 'email@example.com',
      clientId: 'client-id',
      authUri: 'auth-uri',
      tokenUri: 'token-uri',
      authProviderX509CertUrl: 'provider',
      clientX509CertUrl: 'cert-url',
    });
    expect(config.authMoc).toEqual({
      enabled: 'true',
      token: 'token',
      json: '{}',
    });
    expect(config.telegramToken).toBe('telegram-token');
  });

  it('should read the Telegram bot settings, digest at 12 UTC by default', async () => {
    process.env.TELEGRAM_BOT_USERNAME = 'my_academy_bot';
    process.env.TELEGRAM_WEBHOOK_SECRET = 'secret';
    delete process.env.TELEGRAM_DIGEST_HOUR_UTC;

    const { default: config } = await import('./index.js');
    expect(config.telegram).toEqual({
      botUsername: 'my_academy_bot',
      webhookSecret: 'secret',
      digestHourUtc: 12,
    });

    vi.resetModules();
    process.env.TELEGRAM_DIGEST_HOUR_UTC = '9';
    const { default: other } = await import('./index.js');
    expect(other.telegram.digestHourUtc).toBe(9);
  });

  it('should handle undefined private key', async () => {
    delete process.env.SA_PRIVATE_KEY;

    const { default: config } = await import('./index.js');
    expect(config.serviceAccount.privateKey).toBe('');
  });
});
