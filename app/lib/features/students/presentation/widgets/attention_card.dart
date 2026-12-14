import 'package:flutter/material.dart';

import '../../../progress/presentation/widgets/muscle_name.dart';
import '../../domain/entities/student_overview.dart';

/// Inactivity and untrained muscles; hidden when there is nothing to flag.
class AttentionCard extends StatelessWidget {
  const AttentionCard({required this.overview, this.now, super.key});

  final StudentOverview overview;
  final DateTime? now;

  static const inactiveAfterDays = 5;
  static const _maxMuscles = 6;

  String _forgotten() {
    final all = overview.forgottenMuscles;
    final names = all.take(_maxMuscles).map(muscleName).join(', ');
    final more = all.length - _maxMuscles;
    return 'Sem séries no período: $names${more > 0 ? ' e mais $more' : ''}.';
  }

  @override
  Widget build(BuildContext context) {
    final since = overview.daysSinceLast(now ?? DateTime.now());
    final lines = [
      if (since == null)
        'Ainda não registrou nenhum treino.'
      else if (since >= inactiveAfterDays)
        'Está há $since dias sem treinar.',
      if (overview.forgottenMuscles.isNotEmpty) _forgotten(),
    ];
    if (lines.isEmpty) return const SizedBox.shrink();

    final scheme = Theme.of(context).colorScheme;
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 6),
      shape: RoundedRectangleBorder(
        side: BorderSide(color: scheme.tertiary),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Pede atenção',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                color: scheme.tertiary,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 6),
            for (final line in lines)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(line),
              ),
          ],
        ),
      ),
    );
  }
}
