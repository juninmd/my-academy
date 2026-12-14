import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../providers/student_overview_provider.dart';
import 'activity_grid.dart';
import 'attention_card.dart';
import 'recent_sessions_card.dart';
import 'student_kpis.dart';

/// Period picker plus the student's real numbers for that period.
class StudentOverviewSection extends StatelessWidget {
  const StudentOverviewSection({
    required this.studentId,
    required this.days,
    required this.onDaysChanged,
    super.key,
  });

  final String studentId;
  final int days;
  final ValueChanged<int> onDaysChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SegmentedButton<int>(
          segments: const [
            ButtonSegment(value: 7, label: Text('7 dias')),
            ButtonSegment(value: 30, label: Text('30 dias')),
            ButtonSegment(value: 90, label: Text('90 dias')),
          ],
          selected: {days},
          onSelectionChanged: (s) => onDaysChanged(s.first),
        ),
        const SizedBox(height: 12),
        Consumer(
          builder: (context, ref, _) {
            final arg = (studentId: studentId, days: days);
            return ref
                .watch(studentOverviewProvider(arg))
                .when(
                  loading:
                      () => const Padding(
                        padding: EdgeInsets.all(24),
                        child: Center(child: CircularProgressIndicator()),
                      ),
                  error:
                      (e, _) => TextButton.icon(
                        onPressed:
                            () => ref.invalidate(studentOverviewProvider(arg)),
                        icon: const Icon(Icons.refresh),
                        label: const Text(
                          'Não foi possível carregar. Tentar de novo',
                        ),
                      ),
                  data:
                      (o) => Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          StudentKpis(overview: o),
                          const SizedBox(height: 12),
                          ActivityGrid(days: days, activeDays: o.activeDays),
                          const SizedBox(height: 12),
                          AttentionCard(overview: o),
                          RecentSessionsCard(sessions: o.recentSessions),
                        ],
                      ),
                );
          },
        ),
      ],
    );
  }
}
