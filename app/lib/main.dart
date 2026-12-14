import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/date_symbol_data_local.dart';

import 'core/network/dio_provider.dart';
import 'core/router/app_router.dart';
import 'core/widgets/server_waking_banner.dart';
import 'core/theme/app_theme.dart';
import 'package:hive_flutter/hive_flutter.dart';

import 'features/profile/presentation/providers/settings_provider.dart';
import 'firebase_options.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initializeDateFormatting('pt_BR', null);
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);

  await Hive.initFlutter();
  await Hive.openBox('workouts');
  await Hive.openBox('exercise_logs');

  runApp(const ProviderScope(child: MyApp()));
}

class MyApp extends ConsumerWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final settings = ref.watch(settingsProvider);
    ref.watch(serverWarmupProvider);

    return MaterialApp.router(
      title: 'Treino do dia',
      theme: AppTheme.lightPremiumTheme,
      darkTheme: AppTheme.darkPremiumTheme,
      themeMode: settings.themeMode,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [Locale('pt', 'BR')],
      routerConfig: router,
      builder:
          (context, child) =>
              ServerWakingBanner(child: child ?? const SizedBox.shrink()),
    );
  }
}
