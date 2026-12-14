import 'package:dartz/dartz.dart';

import '../../../../core/exceptions/failure.dart';
import '../../../../core/network/api_client.dart';
import '../../../progress/data/models/muscle_overview_dto.dart';
import '../../../progress/domain/entities/muscle_overview_entity.dart';
import '../../domain/entities/student_overview.dart';

/// Reads a student's progress with the routes a contracted personal may use.
class StudentOverviewRepository {
  StudentOverviewRepository(this._api);
  final ApiClient _api;

  Future<Either<Failure, StudentOverview>> load(
    String studentId, {
    int days = 30,
    DateTime? now,
  }) async {
    final today = now ?? DateTime.now();
    final query = {'userId': studentId, 'days': days};
    try {
      final results = await Future.wait([
        _api.get('progress/summary', queryParameters: query),
        _api.get('progress/muscles', queryParameters: query),
        _sessions(studentId, today),
        _sessions(studentId, DateTime(today.year, today.month - 1)),
      ]);
      final summary = results[0] as Map<String, dynamic>;
      final muscles = MuscleOverviewDto.fromJson(
        results[1] as Map<String, dynamic>,
      );
      final sessions = [
        ...results[2] as List<StudentSession>,
        ...results[3] as List<StudentSession>,
      ]..sort((a, b) => b.date.compareTo(a.date));

      return Right(
        StudentOverview(
          days: days,
          trainingDays: (summary['trainingDays'] as num? ?? 0).toInt(),
          totalSets: (summary['totalSets'] as num? ?? 0).toInt(),
          totalVolume: (summary['totalVolume'] as num? ?? 0).toDouble(),
          activeDays: {
            for (final a in (summary['activity'] as List<dynamic>? ?? []))
              DateTime.parse(
                '${(a as Map<String, dynamic>)['date']}T00:00:00Z',
              ),
          },
          recentSessions: sessions,
          forgottenMuscles: [
            for (final m in muscles.muscles)
              if (m.state == MuscleState.untrained) m.muscle,
          ],
        ),
      );
    } on Failure catch (f) {
      return Left(f);
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  Future<List<StudentSession>> _sessions(String id, DateTime month) async {
    final data = await _api.get(
      'workouts-sessions/$id',
      queryParameters: {'month': month.month, 'year': month.year},
    );
    return [
      for (final s in (data as List<dynamic>).cast<Map<String, dynamic>>())
        StudentSession(
          date: DateTime.parse(s['date'] as String),
          groupName:
              (s['workoutsGroups'] as Map<String, dynamic>?)?['name']
                  as String? ??
              'Treino',
        ),
    ];
  }

  /// Ends the contract between the personal trainer and the student.
  Future<Either<Failure, Unit>> removeStudent(int contractId) async {
    try {
      await _api.delete('personals/$contractId');
      return const Right(unit);
    } on Failure catch (f) {
      return Left(f);
    }
  }
}
