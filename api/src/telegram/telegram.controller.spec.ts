import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import configs from '../configs/index.js';
import { AccessService } from '../access/access.service.js';
import { TelegramController } from './telegram.controller.js';

describe('TelegramController', () => {
  const links = {
    settings: vi.fn().mockResolvedValue('settings'),
    updatePreferences: vi.fn().mockResolvedValue('updated'),
    createCode: vi.fn().mockResolvedValue('code'),
    unlink: vi.fn().mockResolvedValue('unlinked'),
    handleUpdate: vi.fn().mockResolvedValue({ ok: true }),
  };
  const controller = new TelegramController(
    links as any,
    new AccessService({} as any),
  );
  const original = configs.telegram.webhookSecret;
  afterEach(() => {
    configs.telegram.webhookSecret = original;
  });

  it('lets users manage only their own Telegram settings', async () => {
    expect(await controller.settings('u1', 'u1')).toBe('settings');
    expect(
      await controller.update('u1', { notifyStudentWorkouts: false }, 'u1'),
    ).toBe('updated');
    expect(await controller.createCode('u1', 'u1')).toBe('code');
    expect(await controller.unlink('u1', 'u1')).toBe('unlinked');
    expect(links.updatePreferences).toHaveBeenCalledWith('u1', {
      notifyStudentWorkouts: false,
    });

    expect(() => controller.settings('u1', 'other')).toThrow(
      ForbiddenException,
    );
    expect(() => controller.update('u1', {}, 'other')).toThrow(
      ForbiddenException,
    );
    expect(() => controller.createCode('u1', 'other')).toThrow(
      ForbiddenException,
    );
    expect(() => controller.unlink('u1', 'other')).toThrow(ForbiddenException);
  });

  it('hides the webhook until a secret is configured', () => {
    configs.telegram.webhookSecret = undefined;
    expect(() => controller.webhook({}, 'x')).toThrow(NotFoundException);
  });

  it('accepts webhook calls only with the secret header', async () => {
    configs.telegram.webhookSecret = 's3cret';
    expect(() => controller.webhook({}, 'wrong')).toThrow(
      UnauthorizedException,
    );
    expect(() => controller.webhook({}, undefined)).toThrow(
      UnauthorizedException,
    );

    const update = { message: { text: '/start MA-ABCDEF', chat: { id: 1 } } };
    expect(await controller.webhook(update, 's3cret')).toEqual({ ok: true });
    expect(links.handleUpdate).toHaveBeenCalledWith(update);
  });
});
