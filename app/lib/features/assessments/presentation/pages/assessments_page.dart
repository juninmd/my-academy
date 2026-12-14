import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/exceptions/failure.dart';
import '../../domain/assessment_entity.dart';
import '../providers/assessments_provider.dart';
import '../widgets/assessment_form_sheet.dart';
import '../widgets/assessment_tile.dart';

/// A student's physical assessments. With [personalId] the personal trainer
/// can record a new one; without it the page is read-only (student view).
class AssessmentsPage extends ConsumerWidget {
  const AssessmentsPage({
    required this.studentId,
    this.studentName,
    this.personalId,
    super.key,
  });

  final String studentId;
  final String? studentName;
  final String? personalId;

  Future<void> _add(
    BuildContext context,
    WidgetRef ref,
    AssessmentEntity? last,
  ) async {
    final draft = await showModalBottomSheet<AssessmentEntity>(
      context: context,
      isScrollControlled: true,
      useRootNavigator: true,
      useSafeArea: true,
      builder: (_) => AssessmentFormSheet(last: last),
    );
    if (draft == null || !context.mounted) return;
    final result = await ref
        .read(assessmentsRepositoryProvider)
        .create(
          studentId: studentId,
          personalId: personalId!,
          assessment: draft,
        );
    if (!context.mounted) return;
    final message = result.fold(
      (Failure f) => 'Não foi possível salvar: ${f.message}',
      (_) => 'Avaliação salva.',
    );
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
    ref.invalidate(assessmentsProvider(studentId));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(assessmentsProvider(studentId));
    final items = async.value ?? const <AssessmentEntity>[];
    return Scaffold(
      appBar: AppBar(
        title: Text(
          studentName == null
              ? 'Minhas avaliações'
              : 'Avaliações · $studentName',
        ),
      ),
      floatingActionButton:
          personalId == null
              ? null
              : FloatingActionButton.extended(
                onPressed:
                    () =>
                        _add(context, ref, items.isEmpty ? null : items.first),
                icon: const Icon(Icons.add),
                label: const Text('Nova avaliação'),
              ),
      body: async.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error:
            (e, _) => Center(
              child: TextButton.icon(
                onPressed: () => ref.invalidate(assessmentsProvider(studentId)),
                icon: const Icon(Icons.refresh),
                label: const Text('Não foi possível carregar. Tentar de novo'),
              ),
            ),
        data:
            (items) =>
                items.isEmpty
                    ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(32),
                        child: Text(
                          personalId == null
                              ? 'Seu personal ainda não registrou nenhuma avaliação.'
                              : 'Nenhuma avaliação ainda. Registre a primeira.',
                          textAlign: TextAlign.center,
                        ),
                      ),
                    )
                    : ListView.builder(
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 96),
                      itemCount: items.length,
                      itemBuilder:
                          (_, i) => AssessmentTile(
                            assessment: items[i],
                            previous:
                                i + 1 < items.length ? items[i + 1] : null,
                          ),
                    ),
      ),
    );
  }
}
