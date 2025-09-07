// lib/screens/register_screen.dart
import 'package:flutter/material.dart';
import '../services/auth_service.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final email = TextEditingController();
  final password = TextEditingController();
  final username = TextEditingController();
  final firstname = TextEditingController();
  final lastname = TextEditingController();
  final nic = TextEditingController();
  final birthday = TextEditingController(); // YYYY-MM-DD
  final telno = TextEditingController();

  bool loading = false;
  String? errorText;

  Future<void> _register() async {
    FocusScope.of(context).unfocus();
    setState(() {
      loading = true;
      errorText = null;
    });

    try {
      await AuthService.register(
        email: email.text.trim(),
        password: password.text,
        username: username.text.trim(),
        firstname: firstname.text.trim(),
        lastname: lastname.text.trim(),
        nic: nic.text.trim(),
        birthday: birthday.text.trim(),
        telno: telno.text.trim(),
        type: 'user', // fixed to 'user'
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Registration successful. Please login.')),
      );
      Navigator.pop(context);
    } catch (e) {
      setState(() => errorText = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final gap = const SizedBox(height: 12);
    return Scaffold(
      appBar: AppBar(title: const Text("Create Account")),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            TextField(
                controller: email,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                    labelText: "Email", border: OutlineInputBorder())),
            gap,
            TextField(
                controller: password,
                obscureText: true,
                decoration: const InputDecoration(
                    labelText: "Password (min 6)",
                    border: OutlineInputBorder())),
            gap,
            TextField(
                controller: username,
                decoration: const InputDecoration(
                    labelText: "Username", border: OutlineInputBorder())),
            gap,
            TextField(
                controller: firstname,
                decoration: const InputDecoration(
                    labelText: "First name", border: OutlineInputBorder())),
            gap,
            TextField(
                controller: lastname,
                decoration: const InputDecoration(
                    labelText: "Last name", border: OutlineInputBorder())),
            gap,
            TextField(
                controller: nic,
                decoration: const InputDecoration(
                    labelText: "NIC", border: OutlineInputBorder())),
            gap,
            TextField(
                controller: birthday,
                decoration: const InputDecoration(
                    labelText: "Birthday (YYYY-MM-DD)",
                    border: OutlineInputBorder())),
            gap,
            TextField(
                controller: telno,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(
                    labelText: "Telephone", border: OutlineInputBorder())),
            const SizedBox(height: 16),
            if (errorText != null)
              Text(errorText!,
                  style: const TextStyle(color: Colors.red),
                  textAlign: TextAlign.center),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: loading ? null : _register,
                style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.green,
                    padding: const EdgeInsets.symmetric(vertical: 14)),
                child: loading
                    ? const SizedBox(
                        width: 22,
                        height: 22,
                        child: CircularProgressIndicator(strokeWidth: 2))
                    : const Text("Create account",
                        style: TextStyle(fontSize: 18, color: Colors.white)),
              ),
            ),
            TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text("Back to Login"))
          ],
        ),
      ),
    );
  }
}
