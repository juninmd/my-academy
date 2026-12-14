import 'package:flutter/material.dart';
import 'package:flutter_hooks/flutter_hooks.dart';

import '../../domain/assessment_entity.dart';
import 'assessment_tile.dart';

double? parseMeasure(String text) {
  final value = double.tryParse(text.trim().replaceAll(',', '.'));
  return value != null && value > 0 ? value : null;
}

/// Weight, height, body fat and circumferences; returns the filled entity.
class AssessmentFormSheet extends HookWidget {
  const AssessmentFormSheet({this.last, super.key});

  /// Previous assessment, to prefill height.
  final AssessmentEntity? last;

  static const _fields = [
    ('weight', 'Peso (kg)'),
    ('height', 'Altura (m)'),
    ('fat', 'Gordura (%)'),
    ('waist', 'Cintura (cm)'),
    ('hip', 'Quadril (cm)'),
    ('arm', 'Braço (cm)'),
    ('leg', 'Coxa (cm)'),
  ];

  @override
  Widget build(BuildContext context) {
    final heightText = last == null ? '' : formatNumber(last!.height);
    final c = {
      for (final f in _fields)
        f.$1: useTextEditingController(
          text: f.$1 == 'height' ? heightText : '',
        ),
    };
    useListenable(Listenable.merge(c.values.toList()));
    final weight = parseMeasure(c['weight']!.text);
    final height = parseMeasure(c['height']!.text);
    final valid = weight != null && height != null && height < 3;
    final draft =
        valid
            ? AssessmentEntity(
              date: DateTime.now(),
              weight: weight,
              height: height,
              fatPercentage: parseMeasure(c['fat']!.text),
              waist: parseMeasure(c['waist']!.text),
              hip: parseMeasure(c['hip']!.text),
              arm: parseMeasure(c['arm']!.text),
              leg: parseMeasure(c['leg']!.text),
            )
            : null;

    return Padding(
      padding: EdgeInsets.fromLTRB(
        16,
        16,
        16,
        16 + MediaQuery.viewInsetsOf(context).bottom,
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Nova avaliação',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                for (final f in _fields)
                  SizedBox(
                    width: 150,
                    child: TextField(
                      key: ValueKey('assessment-${f.$1}'),
                      controller: c[f.$1],
                      keyboardType: const TextInputType.numberWithOptions(
                        decimal: true,
                      ),
                      decoration: InputDecoration(labelText: f.$2),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              draft?.bmi == null
                  ? 'Preencha peso e altura (em metros, ex.: 1,68).'
                  : 'IMC calculado: '
                      '${draft!.bmi!.toStringAsFixed(1).replaceAll('.', ',')}',
            ),
            const SizedBox(height: 12),
            FilledButton(
              onPressed:
                  draft == null ? null : () => Navigator.pop(context, draft),
              child: const Text('Salvar avaliação'),
            ),
          ],
        ),
      ),
    );
  }
}
