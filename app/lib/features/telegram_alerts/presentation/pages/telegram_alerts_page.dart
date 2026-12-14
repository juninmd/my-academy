import 'package:dartz/dartz.dart' hide State;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/exceptions/failure.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/telegram_settings.dart';
import '../providers/telegram_provider.dart';
import '../widgets/telegram_connect_card.dart';

/// Link the Telegram bot and choose which alerts arrive there.
class TelegramAlertsPage extends ConsumerWidget {
  const TelegramAlertsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userId = ref.watch(authProvider).value?.id;
    return Scaffold(
      appBar: AppBar(title: const Text('Avisos no Telegram')),
      body:
          userId == null
              ? const SizedBox.shrink()
              : ref
                  .watch(telegramSettingsProvider(userId))
                  .when(
                    loading:
                        () => const Center(child: CircularProgressIndicator()),
                    error:
                        (e, _) => Center(
                          child: TextButton.icon(
                            onPressed:
                                () => ref.invalidate(
                                  telegramSettingsProvider(userId),
                                ),
                            icon: const Icon(Icons.refresh),
                            label: const Text('Tentar de novo'),
                          ),
                        ),
                    data: (s) => _Body(userId: userId, settings: s),
                  ),
    );
  }
}

class _Body extends ConsumerWidget {
  const _Body({required this.userId, required this.settings});

  final String userId;
  final TelegramSettings settings;

  bool _value(String field) => switch (field) {
    'notifyStudentWorkouts' => settings.notifyStudentWorkouts,
    'notifyInactiveStudents' => settings.notifyInactiveStudents,
    _ => settings.notifyOverduePayments,
  };

  Future<void> _run(
    BuildContext context,
    WidgetRef ref,
    Future<Either<Failure, TelegramSettings>> Function() call,
  ) async {
    final result = await call();
    if (!context.mounted) return;
    result.fold(
      (f) => ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Não foi possível salvar: ${f.message}')),
      ),
      (_) {},
    );
    ref.invalidate(telegramSettingsProvider(userId));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final repo = ref.read(telegramRepositoryProvider);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (!settings.linked)
          TelegramConnectCard(userId: userId)
        else
          Card(
            child: ListTile(
              leading: const Icon(Icons.check_circle_outline),
              title: const Text('Telegram conectado'),
              trailing: TextButton(
                onPressed: () => _run(context, ref, () => repo.unlink(userId)),
                child: const Text('Desconectar'),
              ),
            ),
          ),
        const SizedBox(height: 16),
        Text('Me avise quando', style: Theme.of(context).textTheme.titleMedium),
        Card(
          child: Column(
            children: [
              for (final (field, title, subtitle) in telegramAlertOptions)
                SwitchListTile(
                  title: Text(title),
                  subtitle: Text(subtitle),
                  value: _value(field),
                  onChanged:
                      (v) => _run(
                        context,
                        ref,
                        () => repo.setAlert(userId, field, v),
                      ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}
