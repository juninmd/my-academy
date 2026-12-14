import 'package:flutter/material.dart';

import '../../domain/entities/student_overview.dart';

/// Training days, working sets and volume for the selected period.
class StudentKpis extends StatelessWidget {
  const StudentKpis({required this.overview, super.key});

  final StudentOverview overview;

  @override
  Widget build(BuildContext context) {
    final volume = overview.totalVolume;
    final volumeText =
        volume >= 1000
            ? '${(volume / 1000).toStringAsFixed(1).replaceAll('.', ',')} t'
            : '${volume.round()} kg';
    return Row(
      children: [
        _Kpi(value: '${overview.trainingDays}', label: 'dias de treino'),
        const SizedBox(width: 8),
        _Kpi(value: '${overview.totalSets}', label: 'séries'),
        const SizedBox(width: 8),
        _Kpi(value: volumeText, label: 'volume'),
      ],
    );
  }
}

class _Kpi extends StatelessWidget {
  const _Kpi({required this.value, required this.label});

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Expanded(
      child: Card(
        margin: EdgeInsets.zero,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              FittedBox(
                child: Text(
                  value,
                  style: theme.textTheme.headlineSmall?.copyWith(
                    color: theme.colorScheme.primary,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              Text(label, style: theme.textTheme.bodySmall),
            ],
          ),
        ),
      ),
    );
  }
}
