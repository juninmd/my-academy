import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/network/dio_provider.dart';
import '../../data/repositories/student_overview_repository.dart';
import '../../domain/entities/student_overview.dart';

final studentOverviewRepositoryProvider = Provider<StudentOverviewRepository>(
  (ref) => StudentOverviewRepository(ref.watch(apiClientProvider)),
);

/// A student's overview for the last [days] days, for their personal trainer.
final studentOverviewProvider = FutureProvider.autoDispose
    .family<StudentOverview, ({String studentId, int days})>((ref, arg) async {
      final result = await ref
          .watch(studentOverviewRepositoryProvider)
          .load(arg.studentId, days: arg.days);
      return result.fold((f) => throw f, (o) => o);
    });
