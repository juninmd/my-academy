import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/core/network/retry_interceptor.dart';
import 'package:my_academy/core/network/server_status.dart';

/// Fails the first [failures] requests with [error], then answers 200.
class _FlakyAdapter implements HttpClientAdapter {
  _FlakyAdapter(this.failures, this.error);

  final int failures;
  final DioExceptionType error;
  int calls = 0;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<List<int>>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    calls++;
    if (calls <= failures) {
      throw DioException(requestOptions: options, type: error);
    }
    return ResponseBody.fromString(
      '{"ok":true}',
      200,
      headers: {
        Headers.contentTypeHeader: ['application/json'],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

Dio _dio(_FlakyAdapter adapter) {
  final dio = Dio(BaseOptions(baseUrl: 'http://api.test/'))
    ..httpClientAdapter = adapter;
  dio.interceptors.add(
    RetryInterceptor(
      dio,
      delays: const [Duration.zero, Duration.zero, Duration.zero],
      slowAfter: const Duration(milliseconds: 1),
    ),
  );
  return dio;
}

void main() {
  test('retries a GET until the sleeping server answers', () async {
    final adapter = _FlakyAdapter(2, DioExceptionType.connectionTimeout);
    final response = await _dio(adapter).get<dynamic>('progress');
    expect(response.data, {'ok': true});
    expect(adapter.calls, 3);
    expect(serverWaking.value, isFalse);
  });

  test('gives up after three retries', () async {
    final adapter = _FlakyAdapter(10, DioExceptionType.receiveTimeout);
    await expectLater(
      _dio(adapter).get<dynamic>('progress'),
      throwsA(isA<DioException>()),
    );
    expect(adapter.calls, 4);
    expect(serverWaking.value, isFalse);
  });

  test('never repeats a POST', () async {
    final adapter = _FlakyAdapter(1, DioExceptionType.connectionError);
    await expectLater(
      _dio(adapter).post<dynamic>('workouts-sessions', data: {}),
      throwsA(isA<DioException>()),
    );
    expect(adapter.calls, 1);
  });

  test('only gateway errors and network failures count as transient', () {
    final options = RequestOptions(path: '/');
    DioException bad(int status) => DioException(
      requestOptions: options,
      type: DioExceptionType.badResponse,
      response: Response(requestOptions: options, statusCode: status),
    );
    expect(RetryInterceptor.isTransient(bad(503)), isTrue);
    expect(RetryInterceptor.isTransient(bad(500)), isFalse);
    expect(RetryInterceptor.isTransient(bad(401)), isFalse);
    expect(
      RetryInterceptor.isTransient(
        DioException(requestOptions: options, type: DioExceptionType.cancel),
      ),
      isFalse,
    );
  });

  test(
    'warm-up pings /health at the server root and swallows errors',
    () async {
      final seen = <String>[];
      final dio =
          Dio()
            ..interceptors.add(
              InterceptorsWrapper(
                onRequest: (o, h) {
                  seen.add(o.uri.toString());
                  h.reject(DioException(requestOptions: o));
                },
              ),
            );
      await warmUpServer(dio, 'https://api.example.com/api/');
      expect(seen, ['https://api.example.com/health']);
    },
  );
}
