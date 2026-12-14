import type { Mocked } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { TelegramService } from './telegram.service.js';
import axios from 'axios';
import configs from '../configs/index.js';

vi.mock('axios');
const mockedAxios = axios as Mocked<typeof axios>;

describe('TelegramService', () => {
  let service: TelegramService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TelegramService],
    }).compile();

    service = module.get<TelegramService>(TelegramService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('postChannelMessage', () => {
    const token = configs.telegramToken;
    beforeEach(() => {
      configs.telegramToken = 'bot-token';
    });
    afterEach(() => {
      configs.telegramToken = token;
    });

    it('does not call Telegram without a bot token', async () => {
      configs.telegramToken = undefined;
      expect(await service.postChannelMessage('msg', '1')).toBeNull();
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('should post message to telegram', async () => {
      const message = 'test message';
      const chatId = '123';
      const responseData = { ok: true };

      mockedAxios.post.mockResolvedValue({ data: responseData } as any);

      const result = await service.postChannelMessage(message, chatId);

      expect(result).toBe(responseData);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        `https://api.telegram.org/bot${configs.telegramToken}/sendMessage`,
        {
          chat_id: chatId,
          text: message,
        },
      );
    });

    it('should propagate error if axios fails', async () => {
      const error = new Error('Network Error');
      mockedAxios.post.mockRejectedValue(error);

      await expect(service.postChannelMessage('msg', 'id')).rejects.toThrow(
        error,
      );
    });
  });
});
