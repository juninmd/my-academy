import 'package:flutter/material.dart';
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:hooks_riverpod/hooks_riverpod.dart';

import '../../../../core/widgets/user_avatar.dart';
import '../../../assessments/presentation/pages/assessments_page.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../data/repositories/student_repository.dart';
import '../../domain/entities/student_entity.dart';
import '../providers/student_overview_provider.dart';
import '../widgets/student_overview_section.dart';
import '../widgets/student_plans_card.dart';

/// What a personal trainer sees about one student: real training data,
/// their plans (and prescribing a new one) and physical assessments.
class StudentDetailsPage extends HookConsumerWidget {
  const StudentDetailsPage({required this.student, super.key});
  final StudentEntity student;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final days = useState(30);
    final personalId = ref.watch(authProvider).value?.id;

    return Scaffold(
      appBar: AppBar(
        title: Text(student.name),
        actions: [
          if (student.contractId != null)
            IconButton(
              tooltip: 'Remover aluno',
              icon: const Icon(Icons.person_remove_outlined),
              onPressed: () => _confirmRemove(context, ref, personalId),
            ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ListTile(
            contentPadding: EdgeInsets.zero,
            leading: Hero(
              tag: 'student-${student.id}',
              child: UserAvatar(name: student.name, photoUrl: student.photoUrl),
            ),
            title: Text(student.name),
            subtitle: Text(student.email),
          ),
          const SizedBox(height: 8),
          StudentOverviewSection(
            studentId: student.id,
            days: days.value,
            onDaysChanged: (d) => days.value = d,
          ),
          StudentPlansCard(student: student),
          Card(
            margin: const EdgeInsets.symmetric(vertical: 6),
            child: ListTile(
              leading: const Icon(Icons.monitor_weight_outlined),
              title: const Text('Avaliações físicas'),
              subtitle: const Text('Peso, gordura e medidas, com a evolução'),
              trailing: const Icon(Icons.chevron_right),
              onTap:
                  () => Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder:
                          (_) => AssessmentsPage(
                            studentId: student.id,
                            studentName: student.name,
                            personalId: personalId,
                          ),
                    ),
                  ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _confirmRemove(
    BuildContext context,
    WidgetRef ref,
    String? personalId,
  ) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder:
          (context) => AlertDialog(
            title: const Text('Remover aluno'),
            content: Text(
              'Encerrar o vínculo com ${student.name}? As fichas dele continuam com ele.',
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('Cancelar'),
              ),
              TextButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('Remover'),
              ),
            ],
          ),
    );
    if (confirmed != true || !context.mounted) return;
    final result = await ref
        .read(studentOverviewRepositoryProvider)
        .removeStudent(student.contractId!);
    if (!context.mounted) return;
    result.fold(
      (f) => ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Não foi possível remover: ${f.message}')),
      ),
      (_) {
        if (personalId != null) ref.invalidate(studentsProvider(personalId));
        Navigator.of(context).pop();
      },
    );
  }
}
