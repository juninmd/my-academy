import 'package:flutter/material.dart';

/// One square per day of the period, filled on days with logged sets.
class ActivityGrid extends StatelessWidget {
  const ActivityGrid({
    required this.days,
    required this.activeDays,
    this.now,
    super.key,
  });

  final int days;
  final Set<DateTime> activeDays;
  final DateTime? now;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final today = now ?? DateTime.now();
    final end = DateTime.utc(today.year, today.month, today.day);
    final dates = [
      for (var i = days - 1; i >= 0; i--) end.subtract(Duration(days: i)),
    ];
    final active = dates.where(activeDays.contains).length;
    return Semantics(
      label: 'Treinou em $active de $days dias',
      child: ExcludeSemantics(
        child: GridView.count(
          crossAxisCount: days <= 7 ? 7 : 14,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 4,
          crossAxisSpacing: 4,
          children: [
            for (final d in dates)
              DecoratedBox(
                key: ValueKey(d),
                decoration: BoxDecoration(
                  color:
                      activeDays.contains(d)
                          ? scheme.primary
                          : scheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
