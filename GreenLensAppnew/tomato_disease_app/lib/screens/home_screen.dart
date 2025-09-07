import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:shared_preferences/shared_preferences.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  Future<void> _logout(BuildContext context) async {
    // Sign out from Firebase
    await FirebaseAuth.instance.signOut();

    // Clear saved prefs (optional: if you store tokens/roles)
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();

    // Navigate back to login screen
    if (context.mounted) {
      Navigator.pushReplacementNamed(context, '/login');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('GreenLens Home'),
        actions: [
          IconButton(
            tooltip: 'Logout',
            icon: const Icon(Icons.logout),
            onPressed: () => _logout(context),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const Spacer(),
            _ModeButton(
              title: 'Beginner Mode',
              subtitle: 'Learn basics, tips, and step-by-step guidance',
              icon: Icons.school,
              onTap: () => Navigator.pushNamed(context, '/beginner'),
            ),
            const SizedBox(height: 16),
            _ModeButton(
              title: 'Advanced Mode',
              subtitle: 'Capture/Upload a leaf and get instant analysis',
              icon: Icons.science,
              filled: true,
              onTap: () => Navigator.pushNamed(context, '/capture'),
            ),
            const Spacer(),
          ],
        ),
      ),
    );
  }
}

class _ModeButton extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;
  final VoidCallback onTap;
  final bool filled;
  const _ModeButton({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.onTap,
    this.filled = false,
  });

  @override
  Widget build(BuildContext context) {
    final btn = InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: onTap,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: filled ? Colors.green : Colors.transparent,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: Colors.green, width: 1.2),
        ),
        child: Row(
          children: [
            Icon(icon, size: 36, color: filled ? Colors.white : Colors.green),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: filled ? Colors.white : Colors.green[800],
                      )),
                  const SizedBox(height: 6),
                  Text(
                    subtitle,
                    style: TextStyle(
                      color: filled ? Colors.white70 : Colors.black54,
                    ),
                  ),
                ],
              ),
            ),
            const Icon(Icons.arrow_forward_ios, size: 18),
          ],
        ),
      ),
    );
    return btn;
  }
}
