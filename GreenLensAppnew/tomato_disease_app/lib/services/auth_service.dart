// lib/services/auth_service.dart
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthResult {
  final String uid;
  final String email;
  final String type;
  AuthResult({required this.uid, required this.email, required this.type});
}

class AuthService {
  static final _auth = FirebaseAuth.instance;
  static final _db = FirebaseFirestore.instance;

  /// Login with Firebase Auth and read 'type' from Firestore profile
  static Future<AuthResult> login(String email, String password) async {
    final cred = await _auth.signInWithEmailAndPassword(
      email: email,
      password: password,
    );
    final uid = cred.user!.uid;

    final snap = await _db.collection('users').doc(uid).get();
    final type = (snap.data()?['type'] as String?) ?? 'user';

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('uid', uid);
    await prefs.setString('email', cred.user!.email ?? email);
    await prefs.setString('type', type);

    return AuthResult(uid: uid, email: cred.user!.email ?? email, type: type);
  }

  /// Register new user and create Firestore profile (default type=user)
  static Future<void> register({
    required String email,
    required String password,
    required String username,
    required String firstname,
    required String lastname,
    required String nic,
    required String birthday,
    required String telno,
    String type = 'user',
  }) async {
    final cred = await _auth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
    final uid = cred.user!.uid;

    await cred.user!.updateDisplayName(username);

    final profile = {
      "uid": uid,
      "email": email,
      "username": username,
      "firstname": firstname,
      "lastname": lastname,
      "nic": nic,
      "birthday": birthday,
      "telno": telno,
      "type": type, // default 'user'
      "createdAt": FieldValue.serverTimestamp(),
      "updatedAt": FieldValue.serverTimestamp(),
    };

    await _db
        .collection('users')
        .doc(uid)
        .set(profile, SetOptions(merge: true));

    // Optional verification email (ignore errors)
    try {
      await cred.user!.sendEmailVerification();
    } catch (_) {}
  }

  static Future<void> logout() async {
    await _auth.signOut();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('uid');
    await prefs.remove('email');
    await prefs.remove('type');
  }

  static Stream<User?> authChanges() => _auth.authStateChanges();
}
