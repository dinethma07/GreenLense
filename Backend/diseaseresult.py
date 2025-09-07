
# diseaseresult.py
"""
Saves and fetches disease results per user (with optional image preview + meta).
"""
from __future__ import annotations
from typing import Optional, Dict
from flask import Blueprint, request, jsonify
from firebase_admin import firestore
from connection import db, auth as admin_auth

results_bp = Blueprint("results", __name__)

def _uid_from_request() -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    try:
        id_token = auth_header.split(" ", 1)[1]
        decoded = admin_auth.verify_id_token(id_token)
        return decoded.get("uid")
    except Exception:
        return None

def _ts_to_json(ts) -> Optional[Dict[str, int]]:
    if ts is None:
        return None
    try:
        return {"_seconds": ts.seconds, "_nanoseconds": ts.nanoseconds}
    except Exception:
        return None

# Accept BOTH /results and /results/
@results_bp.route("", methods=["POST"], strict_slashes=False)
@results_bp.route("/", methods=["POST"], strict_slashes=False)
def save_result():
    uid = _uid_from_request()
    if not uid:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json(silent=True) or {}
    disease = (data.get("disease") or "").strip()
    confidence = data.get("confidence")
    image_data_url = data.get("image_data_url") or None
    file_name = (data.get("file_name") or "").strip()
    img_w = data.get("image_width")
    img_h = data.get("image_height")

    # NEW meta
    description = (data.get("description") or "").strip()
    recommendations = data.get("recommendations") or []

    if not disease:
        return jsonify({"error": "Missing 'disease'"}), 400
    try:
        confidence = float(confidence)
    except Exception:
        return jsonify({"error": "Invalid 'confidence'"}), 400

    if image_data_url and len(image_data_url) > 400_000:
        return jsonify({"error": "image_data_url too large"}), 400
    if image_data_url and not image_data_url.startswith("data:image/"):
        return jsonify({"error": "image_data_url must be a data: URL"}), 400

    doc_ref = db.collection("users").document(uid).collection("predictions").document()
    payload = {
        "id": doc_ref.id,
        "uid": uid,
        "disease": disease,
        "confidence": confidence,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "imageDataUrl": image_data_url,
        "fileName": file_name or None,
        "imageWidth": int(img_w) if img_w else None,
        "imageHeight": int(img_h) if img_h else None,
        "description": description or None,
        "recommendations": [str(r) for r in recommendations][:20] if isinstance(recommendations, list) else None,
    }
    doc_ref.set(payload, merge=True)
    return jsonify({"message": "saved", "id": doc_ref.id}), 201

@results_bp.route("", methods=["GET"], strict_slashes=False)
@results_bp.route("/", methods=["GET"], strict_slashes=False)
def list_results():
    uid = _uid_from_request()
    if not uid:
        return jsonify({"error": "Unauthorized"}), 401

    try:
        limit = int(request.args.get("limit", 10))
    except Exception:
        limit = 10

    q = (db.collection("users")
           .document(uid)
           .collection("predictions")
           .order_by("createdAt", direction=firestore.Query.DESCENDING)
           .limit(limit))
    docs = q.stream()

    items = []
    for d in docs:
        obj = d.to_dict() or {}
        obj["createdAt"] = _ts_to_json(obj.get("createdAt"))
        items.append(obj)

    return jsonify({"items": items})
