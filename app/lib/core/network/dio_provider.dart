import 'package:dio/dio.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../utils/constants.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
// import 'package:pretty_dio_logger/pretty_dio_logger.dart';

import 'api_client.dart';
import 'mock_session.dart';
import 'retry_interceptor.dart';

const String _apiBaseUrlFromEnv = String.fromEnvironment('API_BASE_URL');

final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: apiBaseUrl(),
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Accept': 'application/json',
      },
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        if (useMockAuth) {
          options.headers['Authorization'] = 'Bearer ${MockSession.token}';
          return handler.next(options);
        }

        try {
          final user = FirebaseAuth.instance.currentUser;
          if (user != null) {
            final token = await user.getIdToken();
            if (token != null) {
              options.headers['Authorization'] = 'Bearer $token';
            }
          }
        } catch (e) {
          debugPrint('Error getting auth token: $e');
        }
        return handler.next(options);
      },
      onError: (e, handler) async {
        // Firebase refreshes tokens on its own, so a 401 means the session is
        // gone: sign out and let the router send the user back to /login.
        if (e.response?.statusCode == 401 && !useMockAuth) {
          try {
            await FirebaseAuth.instance.signOut();
          } catch (err) {
            debugPrint('Error signing out after 401: $err');
          }
        }
        return handler.next(e);
      },
    ),
  );
  dio.interceptors.add(RetryInterceptor(dio));

  if (kDebugMode) {
    // dio.interceptors.add(
    //   PrettyDioLogger(
    //     requestHeader: true,
    //     requestBody: true,
    //     responseHeader: false,
    //   ),
    // );
  }

  return dio;
});

final apiClientProvider = Provider<ApiClient>((ref) {
  final dio = ref.watch(dioProvider);
  // BaseUrl is already set in Dio options, but ApiClient might overwrite it if we pass it.
  // We'll pass the Dio instance which already has the BaseOptions.
  return ApiClient(baseUrl: apiBaseUrl(), dio: dio);
});

/// Pings /health once at startup so a sleeping server starts before login.
final serverWarmupProvider = FutureProvider<void>((ref) {
  return warmUpServer(ref.watch(dioProvider), apiBaseUrl());
});

String apiBaseUrl() {
  final envUrl = _apiBaseUrlFromEnv.trim();
  if (envUrl.isNotEmpty) {
    return envUrl;
  }

  if (kReleaseMode) {
    return 'https://my-academy-api.onrender.com/api/';
  }

  if (kIsWeb) return 'http://localhost:9000/api/';

  // Android Emulator
  if (defaultTargetPlatform == TargetPlatform.android) {
    return 'http://10.0.2.2:9000/api/';
  }

  // iOS Simulator
  if (defaultTargetPlatform == TargetPlatform.iOS) {
    return 'http://localhost:9000/api/';
  }

  // Fallback
  return _apiBaseUrlFromEnv;
}
