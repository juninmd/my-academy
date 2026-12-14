/// One logged workout of a student.
class StudentSession {
  const StudentSession({required this.date, required this.groupName});

  final DateTime date;
  final String groupName;
}

/// What a personal trainer sees about a student over a period.
class StudentOverview {
  const StudentOverview({
    required this.days,
    required this.trainingDays,
    required this.totalSets,
    required this.totalVolume,
    required this.activeDays,
    required this.recentSessions,
    required this.forgottenMuscles,
  });

  final int days;
  final int trainingDays;
  final int totalSets;

  /// Kilograms lifted (sets × reps × load) in the period.
  final double totalVolume;

  /// Days with logged sets, as UTC dates (time at midnight).
  final Set<DateTime> activeDays;

  /// Newest first.
  final List<StudentSession> recentSessions;

  /// Muscles with no working sets in the period, by slug.
  final List<String> forgottenMuscles;

  DateTime? get lastSession =>
      recentSessions.isEmpty ? null : recentSessions.first.date;

  /// Whole days since the last session, or null when there is none.
  int? daysSinceLast(DateTime now) {
    final last = lastSession;
    if (last == null) return null;
    final today = DateTime.utc(now.year, now.month, now.day);
    final day = DateTime.utc(last.year, last.month, last.day);
    return today.difference(day).inDays;
  }
}
