# auth_guard.py  (new file in Backend/)
from functools import wraps
from flask import request, jsonify
from connection import auth as fb_auth  # Firebase Admin SDK

def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing bearer token"}), 401
        token = auth_header.split(" ", 1)[1].strip()
        try:
            decoded = fb_auth.verify_id_token(token)
        except Exception:
            return jsonify({"error": "Unauthorized"}), 401

        # attach user to request for downstream use
        request.user = decoded  # contains uid, email, name (if present), etc.
        return fn(*args, **kwargs)
    return wrapper
