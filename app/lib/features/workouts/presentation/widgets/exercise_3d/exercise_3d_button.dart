import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../domain/utils/exercise_animation.dart';
import 'exercise_3d_view.dart';

/// Opens the 3D figure over the workout. Empty when the exercise has no clip.
class Exercise3dButton extends StatelessWidget {
  const Exercise3dButton({required this.exerciseName, super.key});

  final String? exerciseName;

  @override
  Widget build(BuildContext context) {
    final clip = exerciseClip(exerciseName);
    if (clip == null) return const SizedBox.shrink();
    return OutlinedButton.icon(
      onPressed: () => _open(context, clip),
      icon: const Icon(Icons.view_in_ar, size: 20),
      label: const Text('Ver como fazer em 3D'),
    );
  }

  void _open(BuildContext context, String clip) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (context) {
        final height = MediaQuery.sizeOf(context).height;
        return Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                exerciseName ?? '',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 12),
              Exercise3dView(clip: clip, height: math.min(520, height * 0.65)),
            ],
          ),
        );
      },
    );
  }
}
