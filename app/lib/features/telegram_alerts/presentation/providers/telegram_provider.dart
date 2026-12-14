import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/dio_provider.dart';
import '../../data/telegram_repository.dart';
import '../../domain/telegram_settings.dart';

final telegramRepositoryProvider = Provider<TelegramRepository>(
  (ref) => TelegramRepository(ref.watch(apiClientProvider)),
);

final telegramSettingsProvider = FutureProvider.autoDispose
    .family<TelegramSettings, String>((ref, userId) async {
      final result = await ref
          .watch(telegramRepositoryProvider)
          .settings(userId);
      return result.fold((f) => throw f, (s) => s);
    });
