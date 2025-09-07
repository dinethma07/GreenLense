
# admin_routes.py
from __future__ import annotations
from typing import Optional, Dict, Any, List, Tuple
from flask import Blueprint, request, jsonify
from firebase_admin import firestore
from connection import db, auth as admin_auth

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")

def _uid_from_request() -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    try:
        token = auth_header.split(" ", 1)[1]
        decoded = admin_auth.verify_id_token(token)
        return decoded.get("uid")
    except Exception:
        return None

def _require_admin() -> Tuple[Optional[str], bool]:
    """
    Verify ID token and check Firestore users/{uid}.type == 'admin'.
    Returns (uid, is_admin).
    """
    uid = _uid_from_request()
    if not uid:
        return None, False
    try:
        snap = db.collection("users").document(uid).get()
        if not snap.exists:
            return uid, False
        user = snap.to_dict() or {}
        return uid, (str(user.get("type") or "").lower() == "admin")
    except Exception:
        return uid, False

def _ts_to_json(ts) -> Dict[str, int] | None:
    try:
        return {"_seconds": ts.seconds, "_nanoseconds": ts.nanoseconds} if ts else None
    except Exception:
        return None

@admin_bp.get("/users")
def list_users():
    uid, is_admin = _require_admin()
    if not uid:
        return jsonify({"error": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"error": "Forbidden"}), 403

    try:
        limit = int(request.args.get("limit", 100))
    except Exception:
        limit = 100

    q = db.collection("users").order_by("createdAt", direction=firestore.Query.DESCENDING).limit(limit)
    docs = q.stream()

    items: List[Dict[str, Any]] = []
    for d in docs:
        data = d.to_dict() or {}
        items.append({
            "uid": data.get("uid") or d.id,
            "email": data.get("email"),
            "username": data.get("username"),
            "firstname": data.get("firstname"),
            "lastname": data.get("lastname"),
            "telno": data.get("telno"),
            "type": data.get("type"),
            "createdAt": _ts_to_json(data.get("createdAt")),
        })

    return jsonify({"items": items})

@admin_bp.get("/users/<uid>/predictions")
def list_user_predictions(uid: str):
    caller_uid, is_admin = _require_admin()
    if not caller_uid:
        return jsonify({"error": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"error": "Forbidden"}), 403

    try:
        limit = int(request.args.get("limit", 50))
    except Exception:
        limit = 50

    q = (db.collection("users").document(uid)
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

# ---------- NEW: Edit user ----------
@admin_bp.patch("/users/<uid>")
def update_user(uid: str):
    caller_uid, is_admin = _require_admin()
    if not caller_uid:
        return jsonify({"error": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"error": "Forbidden"}), 403

    data = request.get_json(silent=True) or {}
    allowed = {"email", "username", "firstname", "lastname", "telno", "type", "password"}
    update = {k: v for k, v in data.items() if k in allowed}

    if "type" in update:
        new_type = str(update["type"]).strip().lower()
        if new_type not in {"user", "admin"}:
            return jsonify({"error": "Invalid 'type'. Allowed: 'user' | 'admin'"}), 400
        update["type"] = new_type

    # Update Firebase Auth (email/password/display_name) if provided
    try:
        auth_kwargs = {}
        if "email" in update and update["email"]:
            auth_kwargs["email"] = update["email"]
        if "password" in update and update["password"]:
            auth_kwargs["password"] = str(update["password"])
        if "username" in update and update["username"]:
            auth_kwargs["display_name"] = update["username"]
        if auth_kwargs:
            admin_auth.update_user(uid, **auth_kwargs)
        if "type" in update:
            # keep custom claim in sync (even though we check Firestore)
            admin_auth.set_custom_user_claims(uid, {"type": update["type"]})
    except Exception as e:
        return jsonify({"error": "Failed to update auth", "details": str(e)}), 500

    # Update Firestore profile
    doc_update = {k: v for k, v in update.items() if k != "password"}
    doc_update["updatedAt"] = firestore.SERVER_TIMESTAMP
    db.collection("users").document(uid).set(doc_update, merge=True)

    # Return merged profile
    snap = db.collection("users").document(uid).get()
    profile = snap.to_dict() or {}
    profile["createdAt"] = _ts_to_json(profile.get("createdAt"))
    profile["updatedAt"] = _ts_to_json(profile.get("updatedAt"))
    return jsonify({"message": "updated", "user": profile})

# ---------- NEW: Delete user ----------
@admin_bp.delete("/users/<uid>")
def delete_user(uid: str):
    caller_uid, is_admin = _require_admin()
    if not caller_uid:
        return jsonify({"error": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"error": "Forbidden"}), 403

    # delete subcollection in batches
    def _delete_coll(coll_ref, batch_size=200):
        while True:
            docs = list(coll_ref.limit(batch_size).stream())
            if not docs:
                break
            batch = db.batch()
            for d in docs:
                batch.delete(d.reference)
            batch.commit()

    try:
        # 1) predictions
        preds_ref = db.collection("users").document(uid).collection("predictions")
        _delete_coll(preds_ref, 200)
        # 2) profile
        db.collection("users").document(uid).delete()
        # 3) auth user
        admin_auth.delete_user(uid)
        return jsonify({"message": "deleted", "uid": uid})
    except Exception as e:
        return jsonify({"error": "Delete failed", "details": str(e)}), 500
