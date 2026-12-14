import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../domain/assessment_entity.dart';

String formatNumber(double value) =>
    NumberFormat('#,##0.##', 'pt_BR').format(value);

/// One assessment, each measure with its change since [previous].
class AssessmentTile extends StatelessWidget {
  const AssessmentTile({required this.assessment, this.previous, super.key});

  final AssessmentEntity assessment;
  final AssessmentEntity? previous;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final bmi = assessment.bmi;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              DateFormat("d 'de' MMMM 'de' y", 'pt_BR').format(assessment.date),
              style: theme.textTheme.titleMedium,
            ),
            if (bmi != null)
              Text('IMC ${bmi.toStringAsFixed(1).replaceAll('.', ',')}'),
            const SizedBox(height: 8),
            Wrap(
              spacing: 16,
              runSpacing: 8,
              children: [
                for (final f in AssessmentField.all)
                  if (f.read(assessment) != null)
                    _Measure(
                      field: f,
                      value: f.read(assessment)!,
                      before: previous == null ? null : f.read(previous!),
                    ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Measure extends StatelessWidget {
  const _Measure({required this.field, required this.value, this.before});

  final AssessmentField field;
  final double value;
  final double? before;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final delta = before == null ? null : value - before!;
    final unit = field.unit == '%' ? 'pp' : field.unit;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(field.label, style: theme.textTheme.bodySmall),
        Text(
          '${formatNumber(value)} ${field.unit}',
          style: theme.textTheme.titleSmall,
        ),
        if (delta != null && delta.abs() >= 0.05)
          Text(
            '${delta > 0 ? '+' : '−'}${formatNumber(delta.abs())} $unit',
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.secondary,
              fontWeight: FontWeight.bold,
            ),
          ),
      ],
    );
  }
}
