import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

/// Shortcuts from the profile: settings, Telegram alerts, own assessments.
class ProfileLinksCard extends StatelessWidget {
  const ProfileLinksCard({super.key});

  static const _links = [
    (
      Icons.settings_rounded,
      'Configurações',
      'Notificações e aparência',
      '/profile/settings',
    ),
    (
      Icons.send_rounded,
      'Avisos no Telegram',
      'Treinos dos alunos, faltas e mensalidades',
      '/profile/telegram',
    ),
    (
      Icons.monitor_weight_outlined,
      'Minhas avaliações',
      'Medidas registradas pelo seu personal',
      '/profile/assessments',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Column(
        children: [
          for (final (icon, title, subtitle, path) in _links)
            ListTile(
              leading: Icon(icon),
              title: Text(title),
              subtitle: Text(subtitle),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => context.push(path),
            ),
        ],
      ),
    );
  }
}
