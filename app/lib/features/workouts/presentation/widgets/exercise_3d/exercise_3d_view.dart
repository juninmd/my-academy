import 'package:flutter/material.dart';

import '../../../../../core/theme/pulse_tokens.dart';
import 'exercise_3d_frame_io.dart'
    if (dart.library.js_interop) 'exercise_3d_frame_web.dart';

/// A 3D figure doing the exercise, with the right form and common mistakes.
class Exercise3dView extends StatelessWidget {
  const Exercise3dView({required this.clip, this.height = 420, super.key});

  final String clip;
  final double height;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context).brightness.name;
    return ClipRRect(
      borderRadius: BorderRadius.circular(PulseRadii.md),
      child: SizedBox(
        height: height,
        child: Exercise3dFrame(
          page: 'assets/exercise3d/index.html?clip=$clip&theme=$theme',
        ),
      ),
    );
  }
}
