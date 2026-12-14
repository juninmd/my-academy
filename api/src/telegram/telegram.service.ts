import { Injectable } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import configs from '../configs/index.js';

@Injectable()
export class TelegramService {
  /** Sends a text message; does nothing (null) when no bot token is configured. */
  async postChannelMessage(message: string, chatId: string) {
    if (!configs.telegramToken) return null;
    const url = `https://api.telegram.org/bot${configs.telegramToken}/sendMessage`;
    const response: AxiosResponse<any> = await axios.post(url, {
      chat_id: chatId,
      text: message,
    });

    return response.data;
  }
}
