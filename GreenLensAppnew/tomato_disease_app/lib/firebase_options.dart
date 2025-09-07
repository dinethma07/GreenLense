// lib/firebase_options.dart
import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) {
      // If you later add a Web app in Firebase, regenerate this with `flutterfire configure`.
      throw UnsupportedError('Web FirebaseOptions not configured.');
    }
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      case TargetPlatform.iOS:
      case TargetPlatform.macOS:
      case TargetPlatform.windows:
      case TargetPlatform.linux:
        throw UnsupportedError('This platform is not configured yet.');
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions are not supported for this platform.',
        );
    }
  }

  // ---- ANDROID (from your google-services.json) ----
  static const FirebaseOptions android = FirebaseOptions(
    apiKey: "AIzaSyAbD6alrt-vwXPdoTbcrJ8cYU3klswYTDM",
    appId: "1:479873939093:android:4d16a389bd5fd10a9d4d9c",
    messagingSenderId: "479873939093",
    projectId: "greenlens-6163a",
    storageBucket: "greenlens-6163a.firebasestorage.app",
  );
}
