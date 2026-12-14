import 'dart:async';

import 'package:dio/dio.dart';

import 'server_status.dart';

/// Retries reads that failed because the server was asleep or overloaded.
///
/// Only GET is retried, so a write is never sent twice. While a request is
/// slow (over [slowAfter]) or being retried, [serverWaking] is true.
class RetryInterceptor extends Interceptor {
  RetryInterceptor(
    this._dio, {
    this.delays = const [
      Duration(seconds: 1),
      Duration(seconds: 3),
      Duration(seconds: 8),
    ],
    this.slowAfter = const Duration(seconds: 5),
  });

  final Dio _dio;
  final List<Duration> delays;
  final Duration slowAfter;
  final Map<RequestOptions, Timer> _slowTimers = {};

  static const _attemptKey = 'retry_attempt';
  static const _retryStatus = {502, 503, 504};

  /// Whether [e] looks like a sleeping or overloaded server.
  static bool isTransient(DioException e) {
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.receiveTimeout:
      case DioExceptionType.connectionError:
        return true;
      case DioExceptionType.badResponse:
        return _retryStatus.contains(e.response?.statusCode);
      default:
        return false;
    }
  }

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    _slowTimers[options] = Timer(slowAfter, () => serverWaking.value = true);
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    _done(response.requestOptions);
    serverWaking.value = false;
    handler.next(response);
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final options = err.requestOptions;
    _done(options);
    final attempt = (options.extra[_attemptKey] as int?) ?? 0;
    final canRetry =
        options.method.toUpperCase() == 'GET' &&
        isTransient(err) &&
        attempt < delays.length;
    if (!canRetry) {
      serverWaking.value = false;
      return handler.next(err);
    }

    serverWaking.value = true;
    await Future<void>.delayed(delays[attempt]);
    options.extra[_attemptKey] = attempt + 1;
    try {
      handler.resolve(await _dio.fetch<dynamic>(options));
    } on DioException catch (e) {
      handler.next(e);
    }
  }

  void _done(RequestOptions options) => _slowTimers.remove(options)?.cancel();
}

/// Wakes the server in the background (before login), with a long timeout.
Future<void> warmUpServer(Dio dio, String baseUrl) async {
  final health = Uri.parse(baseUrl).resolve('/health').toString();
  try {
    await dio.get<dynamic>(
      health,
      options: Options(receiveTimeout: const Duration(seconds: 60)),
    );
  } on DioException {
    // Best effort: real requests show their own errors.
  }
}
