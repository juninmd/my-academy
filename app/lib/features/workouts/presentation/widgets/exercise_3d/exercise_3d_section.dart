import 'package:flutter/material.dart';

import '../../../domain/utils/exercise_animation.dart';
import 'exercise_3d_view.dart';

/// "Como fazer" on the exercise page. Empty when the exercise has no clip.
class Exercise3dSection extends StatelessWidget {
  const Exercise3dSection({required this.exerciseName, super.key});

  final String exerciseName;

  @override
  Widget build(BuildContext context) {
    final clip = exerciseClip(exerciseName);
    if (clip == null) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 24, 16, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Como fazer', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 12),
          Exercise3dView(clip: clip),
        ],
      ),
    );
  }
}
