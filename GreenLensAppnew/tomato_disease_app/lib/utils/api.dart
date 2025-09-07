// // lib/utils/api.dart
// import 'dart:convert';
// import 'dart:io';
// import 'package:http/http.dart' as http;
// import '../config/api_constants.dart'; // <-- NEW

// class PredictResult {
//   final String predictedClass;
//   final double confidence;
//   final Map<String, double> probabilities;

//   PredictResult({
//     required this.predictedClass,
//     required this.confidence,
//     required this.probabilities,
//   });

//   factory PredictResult.fromJson(Map<String, dynamic> j) => PredictResult(
//         predictedClass: j['predicted_class'] as String,
//         confidence: (j['confidence'] as num).toDouble(),
//         probabilities: (j['probabilities'] as Map<String, dynamic>)
//             .map((k, v) => MapEntry(k, (v as num).toDouble())),
//       );
// }

// class DiseaseMeta {
//   final String disease;
//   final String description;
//   final List<String> recommendations;

//   DiseaseMeta({
//     required this.disease,
//     required this.description,
//     required this.recommendations,
//   });

//   factory DiseaseMeta.fromJson(Map<String, dynamic> j) => DiseaseMeta(
//         disease: j['disease'] ?? '',
//         description: j['description'] ?? '',
//         recommendations: (j['recommendations'] as List<dynamic>? ?? [])
//             .map((e) => '$e')
//             .toList(),
//       );
// }

// class Api {
//   /// POST /predict (multipart/form-data with "image")
//   static Future<PredictResult> predict(File image) async {
//     final uri = Uri.parse(ApiConstants.predict);
//     final req = http.MultipartRequest('POST', uri)
//       ..files.add(await http.MultipartFile.fromPath('image', image.path));
//     final res = await http.Response.fromStream(await req.send());
//     if (res.statusCode != 200) {
//       throw Exception('Predict failed (${res.statusCode}): ${res.body}');
//     }
//     return PredictResult.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
//   }

//   /// GET /diseases/<name>
//   static Future<DiseaseMeta> getDiseaseMeta(String name) async {
//     final uri = Uri.parse(ApiConstants.disease(name));
//     final res = await http.get(uri);
//     if (res.statusCode != 200) {
//       throw Exception('Meta fetch failed: ${res.body}');
//     }
//     return DiseaseMeta.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
//   }

//   /// POST /results  (Bearer <Firebase ID token>)
//   static Future<void> saveResult({
//     required String idToken,
//     required PredictResult result,
//     String? imageDataUrl,
//     String? fileName,
//     int? imageWidth,
//     int? imageHeight,
//     DiseaseMeta? meta,
//   }) async {
//     final uri = Uri.parse(ApiConstants.results);
//     final body = {
//       'disease': result.predictedClass,
//       'confidence': result.confidence,
//       'image_data_url': imageDataUrl,
//       'file_name': fileName,
//       'image_width': imageWidth,
//       'image_height': imageHeight,
//       if (meta != null) 'description': meta.description,
//       if (meta != null) 'recommendations': meta.recommendations,
//     };
//     final res = await http.post(
//       uri,
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': 'Bearer $idToken',
//       },
//       body: jsonEncode(body),
//     );
//     if (res.statusCode != 201) {
//       throw Exception('Save failed (${res.statusCode}): ${res.body}');
//     }
//   }
// }
// lib/utils/api.dart
import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import '../config/api_constants.dart';

class PredictResult {
  final String predictedClass;
  final double confidence;
  final Map<String, double> probabilities;

  PredictResult({
    required this.predictedClass,
    required this.confidence,
    required this.probabilities,
  });

  factory PredictResult.fromJson(Map<String, dynamic> j) => PredictResult(
        predictedClass: j['predicted_class'] as String,
        confidence: (j['confidence'] as num).toDouble(),
        probabilities: (j['probabilities'] as Map<String, dynamic>)
            .map((k, v) => MapEntry(k, (v as num).toDouble())),
      );
}

class DiseaseMeta {
  final String disease;
  final String description;
  final List<String> recommendations;

  DiseaseMeta({
    required this.disease,
    required this.description,
    required this.recommendations,
  });

  factory DiseaseMeta.fromJson(Map<String, dynamic> j) => DiseaseMeta(
        disease: j['disease'] ?? '',
        description: j['description'] ?? '',
        recommendations: (j['recommendations'] as List<dynamic>? ?? [])
            .map((e) => '$e')
            .toList(),
      );
}

/// One saved prediction item returned by GET /results
class DiseaseResultItem {
  final String id;
  final String disease;
  final double confidence; // 0..1
  final DateTime? createdAt;
  final String? imageDataUrl;
  final String? fileName;
  final int? imageWidth;
  final int? imageHeight;
  final String? description;
  final List<String>? recommendations;

  DiseaseResultItem({
    required this.id,
    required this.disease,
    required this.confidence,
    required this.createdAt,
    this.imageDataUrl,
    this.fileName,
    this.imageWidth,
    this.imageHeight,
    this.description,
    this.recommendations,
  });

  factory DiseaseResultItem.fromJson(Map<String, dynamic> j) {
    DateTime? toDt(Map<String, dynamic>? ts) {
      if (ts == null) return null;
      final s = ts['_seconds'];
      final ns = ts['_nanoseconds'] ?? 0;

      // Coerce to ints safely
      final int seconds = (s is int) ? s : (s as num).toInt();
      final int nanos = (ns is int) ? ns : (ns as num).toInt();

      // nanos -> millis: integer division
      return DateTime.fromMillisecondsSinceEpoch(
        seconds * 1000 + (nanos ~/ 1000000),
      );
    }

    return DiseaseResultItem(
      id: (j['id'] ?? '') as String,
      disease: (j['disease'] ?? '') as String,
      confidence: (j['confidence'] as num?)?.toDouble() ?? 0.0,
      createdAt: toDt((j['createdAt'] as Map?)?.cast<String, dynamic>()),
      imageDataUrl: j['imageDataUrl'] as String?,
      fileName: j['fileName'] as String?,
      imageWidth: (j['imageWidth'] as num?)?.toInt(),
      imageHeight: (j['imageHeight'] as num?)?.toInt(),
      description: j['description'] as String?,
      recommendations:
          (j['recommendations'] as List?)?.map((e) => e.toString()).toList(),
    );
  }
}

class Api {
  /// POST /predict  (multipart/form-data with "image")
  static Future<PredictResult> predict(File image) async {
    final uri = Uri.parse(ApiConstants.predict);
    final req = http.MultipartRequest('POST', uri)
      ..files.add(await http.MultipartFile.fromPath('image', image.path));
    final res = await http.Response.fromStream(await req.send());
    if (res.statusCode != 200) {
      throw Exception('Predict failed (${res.statusCode}): ${res.body}');
    }
    return PredictResult.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
  }

  /// GET /diseases/<name>  -> description + recommendations
  static Future<DiseaseMeta> getDiseaseMeta(String name) async {
    final uri = Uri.parse(ApiConstants.disease(name));
    final res = await http.get(uri);
    if (res.statusCode != 200) {
      throw Exception('Meta fetch failed: ${res.body}');
    }
    return DiseaseMeta.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
  }

  /// POST /results   (requires Firebase ID token Bearer)
  static Future<void> saveResult({
    required String idToken,
    required PredictResult result,
    String? imageDataUrl, // small preview (optional)
    String? fileName,
    int? imageWidth,
    int? imageHeight,
    DiseaseMeta? meta,
  }) async {
    final uri = Uri.parse(ApiConstants.results);
    final body = {
      'disease': result.predictedClass,
      'confidence': result.confidence,
      'image_data_url': imageDataUrl,
      'file_name': fileName,
      'image_width': imageWidth,
      'image_height': imageHeight,
      if (meta != null) 'description': meta.description,
      if (meta != null) 'recommendations': meta.recommendations,
    };
    final res = await http.post(
      uri,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $idToken',
      },
      body: jsonEncode(body),
    );
    if (res.statusCode != 201) {
      throw Exception('Save failed (${res.statusCode}): ${res.body}');
    }
  }

  /// GET /results?limit=...
  static Future<List<DiseaseResultItem>> fetchResults({
    required String idToken,
    int limit = 20,
  }) async {
    final uri = Uri.parse('${ApiConstants.results}?limit=$limit');
    final res = await http.get(
      uri,
      headers: {'Authorization': 'Bearer $idToken'},
    );
    if (res.statusCode != 200) {
      throw Exception('History fetch failed (${res.statusCode}): ${res.body}');
    }
    final Map<String, dynamic> body = jsonDecode(res.body);
    final List items = (body['items'] as List?) ?? [];
    return items
        .map((e) => DiseaseResultItem.fromJson(
              (e as Map).cast<String, dynamic>(),
            ))
        .toList();
  }
}
