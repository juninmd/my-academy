import 'package:equatable/equatable.dart';

class StudentEntity extends Equatable {
  const StudentEntity({
    required this.id,
    required this.name,
    required this.email,
    this.photoUrl,
    this.contractId,
  });
  final String id;
  final String name;
  final String email;
  final String? photoUrl;

  /// Id of the personal-student contract, when listed by the personal.
  final int? contractId;

  @override
  List<Object?> get props => [id, name, email, photoUrl, contractId];
}
