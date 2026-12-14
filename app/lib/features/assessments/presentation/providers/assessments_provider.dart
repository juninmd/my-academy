import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/dio_provider.dart';
import '../../data/assessments_repository.dart';
import '../../domain/assessment_entity.dart';

final assessmentsRepositoryProvider = Provider<AssessmentsRepository>(
  (ref) => AssessmentsRepository(ref.watch(apiClientProvider)),
);

/// A student's assessments, newest first.
final assessmentsProvider = FutureProvider.autoDispose
    .family<List<AssessmentEntity>, String>((ref, studentId) async {
      final result = await ref
          .watch(assessmentsRepositoryProvider)
          .list(studentId);
      return result.fold((f) => throw f, (items) => items);
    });
