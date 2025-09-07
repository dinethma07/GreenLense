// lib/config/api_constants.dart
class ApiConstants {
  /// Change this to your ngrok/public URL. No trailing slash.
  static const String baseUrl = "https://45ebfcd32b41.ngrok-free.app";

  // ---- Endpoints used by your Flask backend (from app.py) ----
  static String predict = "$baseUrl/predict";
  static String results = "$baseUrl/results";
  static String disease(String name) => "$baseUrl/diseases/$name";
}
