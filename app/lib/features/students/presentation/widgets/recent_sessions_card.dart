import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../domain/entities/student_session_format.dart';
import '../../domain/entities/student_overview.dart';

/// The student's last workouts, newest first.
class RecentSessionsCard extends StatelessWidget {
  const RecentSessionsCard({required this.sessions, this.now, super.key});

  final List<StudentSession> sessions;
  final DateTime? now;

  @override
  Widget build(BuildContext context) {
    final today = now ?? DateTime.now();
    final format = DateFormat("EEE, d 'de' MMM", 'pt_BR');
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 4),
              child: Text(
                'Últimos treinos',
                style: Theme.of(context).textTheme.titleMedium,
              ),
            ),
            if (sessions.isEmpty)
              const ListTile(
                title: Text('Nenhum treino nos últimos dois meses.'),
              ),
            for (final s in sessions.take(5))
              ListTile(
                leading: const Icon(Icons.fitness_center),
                title: Text(s.groupName),
                subtitle: Text(relativeDay(s.date, today, format)),
              ),
          ],
        ),
      ),
    );
  }
}
