/// Whether the user's Telegram is linked and which alerts they want.
class TelegramSettings {
  const TelegramSettings({
    required this.linked,
    required this.notifyStudentWorkouts,
    required this.notifyInactiveStudents,
    required this.notifyOverduePayments,
    this.botUsername,
  });

  factory TelegramSettings.fromJson(Map<String, dynamic> json) =>
      TelegramSettings(
        linked: json['linked'] as bool? ?? false,
        botUsername: json['botUsername'] as String?,
        notifyStudentWorkouts: json['notifyStudentWorkouts'] as bool? ?? true,
        notifyInactiveStudents: json['notifyInactiveStudents'] as bool? ?? true,
        notifyOverduePayments: json['notifyOverduePayments'] as bool? ?? true,
      );

  final bool linked;
  final String? botUsername;
  final bool notifyStudentWorkouts;
  final bool notifyInactiveStudents;
  final bool notifyOverduePayments;
}

/// A code the user sends to the bot ("/start CODE") to link their chat.
class TelegramLinkCode {
  const TelegramLinkCode({
    required this.code,
    required this.command,
    required this.expiresAt,
    this.deepLink,
  });

  factory TelegramLinkCode.fromJson(Map<String, dynamic> json) =>
      TelegramLinkCode(
        code: json['code'] as String,
        command: json['command'] as String,
        expiresAt: DateTime.parse(json['expiresAt'] as String),
        deepLink: json['deepLink'] as String?,
      );

  final String code;
  final String command;
  final DateTime expiresAt;
  final String? deepLink;
}

/// The alert switches, with the API field each one maps to.
const telegramAlertOptions = [
  (
    'notifyStudentWorkouts',
    'Um aluno terminar um treino',
    'Para personal trainers',
  ),
  (
    'notifyInactiveStudents',
    'Um aluno ficar 5 dias sem treinar',
    'Resumo diário, para personal trainers',
  ),
  (
    'notifyOverduePayments',
    'Mensalidades atrasadas',
    'Resumo diário, para donos de academia',
  ),
];
