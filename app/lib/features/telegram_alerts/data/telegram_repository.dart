import 'package:dartz/dartz.dart';

import '../../../core/exceptions/failure.dart';
import '../../../core/network/api_client.dart';
import '../domain/telegram_settings.dart';

/// `/telegram/users/:id`: link the bot and pick which alerts to receive.
class TelegramRepository {
  TelegramRepository(this._api);
  final ApiClient _api;

  Future<Either<Failure, TelegramSettings>> settings(String userId) =>
      _settings(() => _api.get('telegram/users/$userId'));

  Future<Either<Failure, TelegramSettings>> setAlert(
    String userId,
    String field,
    bool value,
  ) => _settings(
    () => _api.patch('telegram/users/$userId', data: {field: value}),
  );

  Future<Either<Failure, TelegramSettings>> unlink(String userId) =>
      _settings(() => _api.delete('telegram/users/$userId/link'));

  Future<Either<Failure, TelegramLinkCode>> createCode(String userId) async {
    try {
      final data = await _api.post('telegram/users/$userId/link-code');
      return Right(TelegramLinkCode.fromJson(data as Map<String, dynamic>));
    } on Failure catch (f) {
      return Left(f);
    }
  }

  Future<Either<Failure, TelegramSettings>> _settings(
    Future<dynamic> Function() call,
  ) async {
    try {
      final data = await call();
      return Right(TelegramSettings.fromJson(data as Map<String, dynamic>));
    } on Failure catch (f) {
      return Left(f);
    }
  }
}
