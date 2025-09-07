// lib/screens/beginner_guide_screen.dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class BeginnerGuideScreen extends StatefulWidget {
  const BeginnerGuideScreen({super.key});

  @override
  State<BeginnerGuideScreen> createState() => _BeginnerGuideScreenState();
}

class _BeginnerGuideScreenState extends State<BeginnerGuideScreen> {
  /// Per-step durations in days. All 3 days; edit any value to customize.
  static const List<int> kStepDays = [3, 3, 3, 3, 3, 3, 3, 3];

  late final List<_StepData> _steps = [
    _StepData(
      title: 'Step 1: Choosing the Right Variety',
      body:
          'Select a tomato variety that suits your local climate and soil. Disease-resistant varieties are best for beginners.',
    ),
    _StepData(
      title: 'Step 2: Preparing the Land',
      body:
          'Use sunny spots with fertile, well-drained soil. Add compost or well-rotted manure. Aim for pH 6.0–6.8.',
    ),
    _StepData(
      title: 'Step 3: Seed Selection and Planting',
      body:
          'Use certified, disease-free seeds. Raise in nursery/seedbed; transplant strong 4–6 week seedlings with good spacing.',
    ),
    _StepData(
      title: 'Step 4: Watering',
      body:
          'Water regularly at the base (not leaves). Morning watering is ideal to reduce disease risk.',
    ),
    _StepData(
      title: 'Step 5: Staking and Pruning',
      body:
          'Support with stakes/cages/strings. Remove yellow/diseased lower leaves and extra side shoots.',
    ),
    _StepData(
      title: 'Step 6: Fertilizing',
      body:
          'Feed at planting and through growth. Ensure potassium & calcium during flowering/fruiting. Compost tea/wood ash can help.',
    ),
    _StepData(
      title: 'Step 7: Best Practices for Disease Prevention',
      body:
          'Rotate crops, mulch to reduce splash, scout daily, remove infected parts promptly, and keep fields clean.',
    ),
    _StepData(
      title: 'Step 8: Harvesting',
      body:
          'Pick when fully colored and firm. Handle gently and store in a cool, shaded place. Frequent picking boosts yield.',
    ),
  ];

  DateTime? _startAt; // when user tapped Start Plan
  Timer? _ticker;

  @override
  void initState() {
    super.initState();
    _loadStart();
  }

  @override
  void dispose() {
    _ticker?.cancel();
    super.dispose();
  }

  Future<void> _loadStart() async {
    final prefs = await SharedPreferences.getInstance();
    final ms = prefs.getInt('beginner_start_at');
    setState(() {
      _startAt = (ms == null) ? null : DateTime.fromMillisecondsSinceEpoch(ms);
    });
    _ensureTicker();
  }

  Future<void> _startPlan() async {
    final now = DateTime.now();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('beginner_start_at', now.millisecondsSinceEpoch);
    setState(() => _startAt = now);
    _ensureTicker();
  }

  Future<void> _resetPlan() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('beginner_start_at');
    setState(() => _startAt = null);
    _ticker?.cancel();
  }

  void _ensureTicker() {
    _ticker?.cancel();
    if (_startAt != null) {
      // Update UI every 30s so the remaining timer text stays fresh.
      _ticker = Timer.periodic(const Duration(seconds: 30), (_) {
        if (mounted) setState(() {});
      });
    }
  }

  int get _totalDays => kStepDays.fold(0, (a, b) => a + b);

  /// Returns active step index (0..n-1), n when finished, or -1 if not started.
  int _activeStepIndex(DateTime now) {
    if (_startAt == null) return -1;
    final elapsed = now.difference(_startAt!);
    final elapsedDays = elapsed.inSeconds < 0 ? 0 : elapsed.inDays; // floor
    int sum = 0;
    for (int i = 0; i < kStepDays.length; i++) {
      sum += kStepDays[i];
      if (elapsedDays < sum) return i;
    }
    return kStepDays.length; // finished all
  }

  DateTime _stepStartAt(int index) {
    var start = _startAt!;
    for (int i = 0; i < index; i++) {
      start = start.add(Duration(days: kStepDays[i]));
    }
    return start;
  }

  DateTime _stepEndAt(int index) =>
      _stepStartAt(index).add(Duration(days: kStepDays[index]));

  Duration _remainingForActive(int index, DateTime now) {
    final end = _stepEndAt(index);
    final left = end.difference(now);
    return left.isNegative ? Duration.zero : left;
  }

  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final started = _startAt != null;
    final active = started ? _activeStepIndex(now) : -1;
    final finished = started && active >= _steps.length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Beginner Mode — Guide'),
        actions: [
          if (started)
            IconButton(
              tooltip: 'Reset plan',
              icon: const Icon(Icons.restart_alt),
              onPressed: _resetPlan,
            ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Beginner’s Guide to Growing Tomatoes',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            started
                ? finished
                    ? 'Plan completed 🎉'
                    : 'Only the current step is shown. Next step unlocks automatically in ${kStepDays[active < 0 ? 0 : active]} days.'
                : 'Tap Start to begin. Each step lasts ${kStepDays[0]} days.',
          ),
          const SizedBox(height: 12),

          // Not started: show summary + start button
          if (!started) ...[
            _SummaryCard(totalDays: _totalDays, steps: _steps.length),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                icon: const Icon(Icons.play_arrow),
                label: Text('Start ${_steps.length * kStepDays[0]}-Day Plan'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
                onPressed: _startPlan,
              ),
            ),
          ] else ...[
            // Started: show active banner (if not finished)
            if (!finished)
              _ActiveBanner(
                activeIndex: active,
                endAt: _stepEndAt(active),
                remaining: _remainingForActive(active, now),
              ),
            const SizedBox(height: 8),

            // --- Sequential reveal: show only completed + active ---
            // lastIndexToShow = active + 1 (or all if finished)
            Builder(
              builder: (_) {
                final int lastIndexToShow = finished
                    ? _steps.length
                    : (active + 1).clamp(0, _steps.length);
                return Column(
                  children: [
                    for (int i = 0; i < lastIndexToShow; i++)
                      _buildStepTile(i, now, active),
                  ],
                );
              },
            ),

            const SizedBox(height: 16),
            if (finished)
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.green.withOpacity(.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.green),
                ),
                child: const Text(
                  'Great job! You have completed all beginner steps.',
                  style: TextStyle(fontWeight: FontWeight.w600),
                ),
              ),
          ],
        ],
      ),
    );
  }

  Widget _buildStepTile(int i, DateTime now, int active) {
    final data = _steps[i];

    late final _StepStatus status;
    if (_startAt == null) {
      status = _StepStatus.upcoming;
    } else {
      if (i < active) {
        status = _StepStatus.completed;
      } else if (i == active) {
        status = _StepStatus.active;
      } else {
        status = _StepStatus.upcoming;
      }
    }

    final start = (_startAt == null) ? null : _stepStartAt(i);
    final end = (_startAt == null) ? null : _stepEndAt(i);

    IconData icon;
    Color color;
    switch (status) {
      case _StepStatus.completed:
        icon = Icons.check_circle;
        color = Colors.green;
        break;
      case _StepStatus.active:
        icon = Icons.play_circle_fill;
        color = Colors.orange;
        break;
      case _StepStatus.upcoming:
      default:
        icon = Icons.radio_button_unchecked;
        color = Colors.grey;
        break;
    }

    String subtitle;
    if (_startAt == null) {
      subtitle = 'Duration: ${kStepDays[i]} days';
    } else {
      if (status == _StepStatus.completed) {
        subtitle = 'Completed • ${_fmtDate(end!)}';
      } else if (status == _StepStatus.active) {
        final remaining = _remainingForActive(i, now);
        subtitle =
            'Ends ${_fmtDate(end!)} • ${_fmtRemaining(remaining)} remaining';
      } else {
        subtitle = 'Scheduled ${_fmtDate(start!)} → ${_fmtDate(end!)}';
      }
    }

    return Card(
      elevation: 0,
      margin: const EdgeInsets.symmetric(vertical: 6),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: ListTile(
        leading: Icon(icon, color: color, size: 28),
        title: Text(
          data.title,
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(subtitle),
            const SizedBox(height: 6),
            Text(data.body),
          ],
        ),
        trailing: Text('${kStepDays[i]}d'),
      ),
    );
  }

  String _fmtDate(DateTime dt) {
    final y = dt.year.toString().padLeft(4, '0');
    final m = dt.month.toString().padLeft(2, '0');
    final d = dt.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  String _fmtRemaining(Duration d) {
    final days = d.inDays;
    final hours = d.inHours % 24;
    final mins = d.inMinutes % 60;
    if (days > 0) return '${days}d ${hours}h ${mins}m';
    if (hours > 0) return '${hours}h ${mins}m';
    return '${mins}m';
  }
}

enum _StepStatus { completed, active, upcoming }

class _StepData {
  final String title;
  final String body;
  const _StepData({required this.title, required this.body});
}

class _SummaryCard extends StatelessWidget {
  final int totalDays;
  final int steps;
  const _SummaryCard({super.key, required this.totalDays, required this.steps});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.green.withOpacity(.06),
        border: Border.all(color: Colors.green),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          const Icon(Icons.timeline, color: Colors.green),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              '$steps steps • $totalDays days total (auto-advance every 3 days)',
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}

class _ActiveBanner extends StatelessWidget {
  final int activeIndex;
  final DateTime endAt;
  final Duration remaining;
  const _ActiveBanner({
    super.key,
    required this.activeIndex,
    required this.endAt,
    required this.remaining,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.orange.withOpacity(.08),
        border: Border.all(color: Colors.orange),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          const Icon(Icons.play_arrow, color: Colors.orange),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Active: Step ${activeIndex + 1} • Ends ${_fmt(endAt)} • ${_fmtRemain(remaining)} left',
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }

  String _fmt(DateTime dt) =>
      '${dt.year}-${dt.month.toString().padLeft(2, '0')}-${dt.day.toString().padLeft(2, '0')}';

  String _fmtRemain(Duration d) {
    final days = d.inDays;
    final hours = d.inHours % 24;
    final mins = d.inMinutes % 60;
    if (days > 0) return '${days}d ${hours}h ${mins}m';
    if (hours > 0) return '${hours}h ${mins}m';
    return '${mins}m';
  }
}
