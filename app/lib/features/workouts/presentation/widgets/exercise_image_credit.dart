import 'package:flutter/material.dart';

/// Credits the bundled drawings, as their CC BY-SA license asks. Pictures from
/// anywhere else show nothing.
class ExerciseImageCredit extends StatelessWidget {
  const ExerciseImageCredit({required this.image, super.key});

  static const _bundledDrawings = 'assets/images/exercises/';

  final String? image;

  @override
  Widget build(BuildContext context) {
    if (!(image?.startsWith(_bundledDrawings) ?? false)) {
      return const SizedBox.shrink();
    }
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
      child: Text(
        'Desenho adaptado de Everkinetic e Workout Guide (CC BY-SA 4.0)',
        style: theme.textTheme.bodySmall?.copyWith(
          color: theme.colorScheme.onSurfaceVariant,
        ),
      ),
    );
  }
}
