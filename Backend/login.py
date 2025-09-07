# login.py
import os
import requests
from flask import Blueprint, request, jsonify
from connection import auth, db  
from dotenv import load_dotenv

load_dotenv()

auth_login_bp = Blueprint("auth_login_bp", __name__, url_prefix="/auth")

API_KEY = os.getenv("FIREBASE_WEB_API_KEY")  # set in .env

def _bad_request(msg, details=None):
    payload = {"error": msg}
    if details:
        payload["details"] = details
    return jsonify(payload), 400

@auth_login_bp.route("/login", methods=["POST"])
def login():
    """
    POST /auth/login
    {
      "email": "user@example.com",
      "password": "secret123"
    }
    """
    if not request.is_json:
        return _bad_request("Expected application/json body")

    if not API_KEY:
        return jsonify({"error": "Server misconfigured: missing FIREBASE_WEB_API_KEY"}), 500

    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip()
    password = data.get("password") or ""

    missing = [k for k in ["email", "password"] if not data.get(k)]
    if missing:
        return _bad_request("Missing required fields", {"missing": missing})

    try:
        # 1) Sign in with Firebase Identity Toolkit (no email-verify check)
        url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={API_KEY}"
        payload = {"email": email, "password": password, "returnSecureToken": True}
        r = requests.post(url, json=payload, timeout=10)

        if r.status_code != 200:
            # Normalize common errors
            try:
                err = r.json().get("error", {})
                code = (err.get("message") or "").upper()
            except Exception:
                code = "UNKNOWN_ERROR"

            if code in ("EMAIL_NOT_FOUND", "INVALID_PASSWORD"):
                return jsonify({"error": "Invalid email or password"}), 401
            if code == "USER_DISABLED":
                return jsonify({"error": "User account is disabled"}), 403

            return jsonify({"error": "Authentication failed", "details": code}), 400

        res = r.json()
        uid = res["localId"]
        id_token = res["idToken"]
        refresh_token = res["refreshToken"]
        expires_in = res.get("expiresIn", "3600")

        # 2) Determine user type (claims first, then Firestore)
        user_type = None
        try:
            u = auth.get_user(uid)
            if u.custom_claims and isinstance(u.custom_claims, dict):
                user_type = u.custom_claims.get("type")
        except Exception:
            pass

        if not user_type:
            doc = db.collection("users").document(uid).get()
            if doc.exists:
                user_type = (doc.to_dict() or {}).get("type")

        if user_type not in ("user", "admin"):
            user_type = "user"

        return jsonify({
            "message": "Login success",
            "uid": uid,
            "email": email,
            "type": user_type,
            "idToken": id_token,
            "refreshToken": refresh_token,
            "expiresIn": expires_in
        }), 200

    except requests.Timeout:
        return jsonify({"error": "Auth service timeout"}), 504
    except Exception as e:
        return jsonify({"error": "Internal server error", "details": str(e)}), 500
