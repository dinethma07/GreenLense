// lib/screens/capture_screen.dart
import 'dart:io';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../utils/api.dart';

class CaptureScreen extends StatefulWidget {
  const CaptureScreen({super.key});

  @override
  State<CaptureScreen> createState() => _CaptureScreenState();
}

class _CaptureScreenState extends State<CaptureScreen> {
  bool _busy = false;
  final _picker = ImagePicker();

  Future<void> _pickAndPredict(ImageSource source) async {
    try {
      setState(() => _busy = true);

      final XFile? x = await _picker.pickImage(
        source: source,
        imageQuality: 95,
        maxHeight: 1600,
        maxWidth: 1600,
      );
      if (x == null) return;

      final file = File(x.path);

      // 1) Predict
      final prediction = await Api.predict(file);

      // 2) Fetch meta
      final meta = await Api.getDiseaseMeta(prediction.predictedClass);

      // 3) Save result (requires ID token)
      final user = FirebaseAuth.instance.currentUser;
      if (user != null) {
        final token = await user.getIdToken();
        if (token == null || token.isEmpty) {
          throw Exception('Failed to obtain ID token');
        }

        String? dataUrl;
        try {
          final bytes = await file.readAsBytes();
          if (bytes.lengthInBytes < 200 * 1024) {
            dataUrl = 'data:image/jpeg;base64,${base64Encode(bytes)}';
          }
        } catch (_) {}

        await Api.saveResult(
          idToken: token,
          result: prediction,
          imageDataUrl: dataUrl,
          fileName: file.path.split('/').last,
          meta: meta,
        );
      }

      if (!mounted) return;
      _showResultSheet(prediction, meta);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _showResultSheet(PredictResult r, DiseaseMeta meta) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(
                      color: Colors.black26,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                Text(
                  r.predictedClass.replaceAll('_', ' '),
                  style: const TextStyle(
                      fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 6),
                Text('Confidence: ${(r.confidence * 100).toStringAsFixed(1)}%'),
                const SizedBox(height: 12),
                if (meta.description.isNotEmpty) ...[
                  const Text('Description',
                      style: TextStyle(fontWeight: FontWeight.w600)),
                  Text(meta.description),
                  const SizedBox(height: 10),
                ],
                if (meta.recommendations.isNotEmpty) ...[
                  const Text('Recommendations',
                      style: TextStyle(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 6),
                  ...meta.recommendations.map((s) => Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('• '),
                          Expanded(child: Text(s)),
                        ],
                      )),
                ],
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () => Navigator.pop(ctx),
                    style:
                        ElevatedButton.styleFrom(backgroundColor: Colors.green),
                    child: const Text('Close',
                        style: TextStyle(color: Colors.white)),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  void _showPickerSheet() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) => SafeArea(
        child: Wrap(
          children: [
            ListTile(
              leading: const Icon(Icons.photo_camera),
              title: const Text('Capture with camera'),
              onTap: () {
                Navigator.pop(context);
                _pickAndPredict(ImageSource.camera);
              },
            ),
            ListTile(
              leading: const Icon(Icons.photo_library),
              title: const Text('Select from gallery'),
              onTap: () {
                Navigator.pop(context);
                _pickAndPredict(ImageSource.gallery);
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Advanced Mode — Capture'),
        actions: [
          IconButton(
            tooltip: 'History',
            icon: const Icon(Icons.history),
            onPressed: () => Navigator.pushNamed(context, '/history'),
          ),
        ],
      ),
      body: Center(
        child: _busy
            ? const CircularProgressIndicator()
            : const Text('Capture or select a tomato leaf to analyze.'),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _busy ? null : _showPickerSheet,
        icon: const Icon(Icons.camera_alt),
        label: const Text('Detect disease'),
        backgroundColor: Colors.green,
      ),
    );
  }
}
