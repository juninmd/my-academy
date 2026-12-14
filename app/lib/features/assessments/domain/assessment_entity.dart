/// A physical assessment recorded by a personal trainer.
class AssessmentEntity {
  const AssessmentEntity({
    required this.date,
    required this.weight,
    required this.height,
    this.id,
    this.fatPercentage,
    this.waist,
    this.hip,
    this.arm,
    this.leg,
  });

  final int? id;
  final DateTime date;

  /// Kilograms.
  final double weight;

  /// Meters.
  final double height;

  final double? fatPercentage;

  /// Circumferences in centimeters.
  final double? waist;
  final double? hip;
  final double? arm;
  final double? leg;

  /// Body mass index (kg/m²), or null when height is not usable.
  double? get bmi => height > 0 ? weight / (height * height) : null;
}

/// Fields of an assessment, in display order, with unit and reader.
class AssessmentField {
  const AssessmentField(this.label, this.unit, this.read);

  final String label;
  final String unit;
  final double? Function(AssessmentEntity) read;

  static final all = <AssessmentField>[
    AssessmentField('Peso', 'kg', (a) => a.weight),
    AssessmentField('Gordura', '%', (a) => a.fatPercentage),
    AssessmentField('Cintura', 'cm', (a) => a.waist),
    AssessmentField('Quadril', 'cm', (a) => a.hip),
    AssessmentField('Braço', 'cm', (a) => a.arm),
    AssessmentField('Coxa', 'cm', (a) => a.leg),
  ];
}
