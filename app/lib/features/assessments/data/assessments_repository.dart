import 'package:dartz/dartz.dart';

import '../../../core/exceptions/failure.dart';
import '../../../core/network/api_client.dart';
import '../domain/assessment_entity.dart';

/// `/assessments`: personal trainers record, students and personals read.
class AssessmentsRepository {
  AssessmentsRepository(this._api);
  final ApiClient _api;

  /// Newest first.
  Future<Either<Failure, List<AssessmentEntity>>> list(String studentId) async {
    try {
      final data = await _api.get(
        'assessments',
        queryParameters: {'studentId': studentId},
      );
      final items =
          (data as List<dynamic>)
              .cast<Map<String, dynamic>>()
              .map(fromJson)
              .toList()
            ..sort((a, b) => b.date.compareTo(a.date));
      return Right(items);
    } on Failure catch (f) {
      return Left(f);
    }
  }

  Future<Either<Failure, Unit>> create({
    required String studentId,
    required String personalId,
    required AssessmentEntity assessment,
  }) async {
    try {
      await _api.post(
        'assessments',
        data: toJson(assessment, studentId: studentId, personalId: personalId),
      );
      return const Right(unit);
    } on Failure catch (f) {
      return Left(f);
    }
  }

  static AssessmentEntity fromJson(Map<String, dynamic> json) {
    double? num_(String key) => (json[key] as num?)?.toDouble();
    return AssessmentEntity(
      id: json['id'] as int?,
      date: DateTime.parse(json['date'] as String),
      weight: num_('weight') ?? 0,
      height: num_('height') ?? 0,
      fatPercentage: num_('fatPercentage'),
      waist: num_('waist'),
      hip: num_('hip'),
      arm: num_('arm'),
      leg: num_('leg'),
    );
  }

  static Map<String, dynamic> toJson(
    AssessmentEntity a, {
    required String studentId,
    required String personalId,
  }) {
    final bmi = a.bmi;
    return {
      'studentId': studentId,
      'personalId': personalId,
      'weight': a.weight,
      'height': a.height,
      if (bmi != null) 'imc': double.parse(bmi.toStringAsFixed(1)),
      if (a.fatPercentage != null) 'fatPercentage': a.fatPercentage,
      if (a.waist != null) 'waist': a.waist,
      if (a.hip != null) 'hip': a.hip,
      if (a.arm != null) 'arm': a.arm,
      if (a.leg != null) 'leg': a.leg,
    };
  }
}
