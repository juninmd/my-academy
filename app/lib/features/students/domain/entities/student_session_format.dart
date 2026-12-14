import 'package:intl/intl.dart';

/// "Hoje", "Ontem" or the formatted date, comparing calendar days in UTC.
String relativeDay(DateTime date, DateTime now, DateFormat format) {
  final day = DateTime.utc(date.year, date.month, date.day);
  final today = DateTime.utc(now.year, now.month, now.day);
  final diff = today.difference(day).inDays;
  if (diff == 0) return 'Hoje';
  if (diff == 1) return 'Ontem';
  return format.format(date);
}
