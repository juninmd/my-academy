import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';

import '../../domain/telegram_settings.dart';
import '../providers/telegram_provider.dart';

/// Not linked yet: get a code, send it to the bot, then check again.
class TelegramConnectCard extends HookConsumerWidget {
  const TelegramConnectCard({required this.userId, super.key});

  final String userId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final code = useState<TelegramLinkCode?>(null);
    final busy = useState(false);
    final theme = Theme.of(context);

    Future<void> generate() async {
      busy.value = true;
      final result = await ref
          .read(telegramRepositoryProvider)
          .createCode(userId);
      busy.value = false;
      if (!context.mounted) return;
      result.fold(
        (f) => ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Não foi possível gerar o código: ${f.message}'),
          ),
        ),
        (c) => code.value = c,
      );
    }

    final c = code.value;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Conectar o Telegram', style: theme.textTheme.titleMedium),
            const SizedBox(height: 6),
            const Text(
              'Gere um código e envie ao bot do My Academy. Ele confirma que a conta é sua.',
            ),
            const SizedBox(height: 12),
            if (c == null)
              FilledButton(
                onPressed: busy.value ? null : generate,
                child: const Text('Gerar código'),
              )
            else ...[
              SelectableText(
                c.command,
                textAlign: TextAlign.center,
                style: theme.textTheme.headlineSmall?.copyWith(
                  color: theme.colorScheme.primary,
                  fontWeight: FontWeight.bold,
                ),
              ),
              if (c.deepLink != null)
                SelectableText(c.deepLink!, textAlign: TextAlign.center),
              const SizedBox(height: 4),
              const Text('Vale por 15 minutos.', textAlign: TextAlign.center),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () async {
                  await Clipboard.setData(ClipboardData(text: c.command));
                  if (!context.mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Comando copiado.')),
                  );
                },
                icon: const Icon(Icons.copy),
                label: const Text('Copiar comando'),
              ),
              const SizedBox(height: 8),
              FilledButton(
                onPressed:
                    () => ref.invalidate(telegramSettingsProvider(userId)),
                child: const Text('Já enviei, verificar'),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
