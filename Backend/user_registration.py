# user_registration.py
from flask import Blueprint, request, jsonify
from connection import auth, db
from firebase_admin import auth as admin_auth
from google.cloud.firestore_v1 import SERVER_TIMESTAMP

auth_bp = Blueprint("auth_bp", __name__, url_prefix="/auth")

REQUIRED = [
    "email", "password", "username",
    "firstname", "lastname", "nic",
    "birthday", "telno", "type"   # type: "user" | "admin"
]

def _bad_request(msg, details=None):
    payload = {"error": msg}
    if details:
        payload["details"] = details
    return jsonify(payload), 400

@auth_bp.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "firebase": True})

@auth_bp.route("/register", methods=["POST"])
def register():
    """
    JSON body:
    {
      "email": "user@example.com",
      "password": "secret123",
      "username": "kalana",
      "firstname": "Kalana",
      "lastname": "Kasun",
      "nic": "200012345678",
      "birthday": "2000-05-10",
      "telno": "+94XXXXXXXXX",
      "type": "user"    # or "admin"
    }
    """
    if not request.is_json:
        return _bad_request("Expected application/json body")

    data = request.get_json(silent=True) or {}

    # Basic validation
    missing = [k for k in REQUIRED if not str(data.get(k) or "").strip()]
    if missing:
        return _bad_request("Missing required fields", {"missing": missing})

    email      = data["email"].strip()
    password   = str(data["password"])
    username   = data["username"].strip()
    firstname  = data["firstname"].strip()
    lastname   = data["lastname"].strip()
    nic        = data["nic"].strip()
    birthday   = data["birthday"].strip()   # keep as string or parse later
    telno      = data["telno"].strip()
    user_type  = data["type"].strip().lower()

    if user_type not in ("user", "admin"):
        return _bad_request("Invalid 'type'. Allowed: 'user' or 'admin'.")
    if len(password) < 6:
        return _bad_request("Password must be at least 6 characters.")

    try:
        # Optional: simple uniqueness check for username (best-effort)
        exists = (db.collection("users").where("username", "==", username).limit(1).get())
        if exists:
            return jsonify({"error": "Username already taken"}), 409

        # 1) Create Firebase Auth user (use username as display_name)
        user = auth.create_user(
            email=email,
            password=password,
            display_name=username,
            email_verified=False,
            disabled=False
        )

        # 2) Set custom claims (role/type)
        auth.set_custom_user_claims(user.uid, {"type": user_type})

        # 3) Firestore profile
        profile = {
            "uid": user.uid,
            "email": email,
            "username": username,
            "firstname": firstname,
            "lastname": lastname,
            "nic": nic,
            "birthday": birthday,
            "telno": telno,
            "type": user_type,
            "createdAt": SERVER_TIMESTAMP,
            "updatedAt": SERVER_TIMESTAMP,
        }
        db.collection("users").document(user.uid).set(profile, merge=True)

        # 4) Email verification link
        verify_link = admin_auth.generate_email_verification_link(email)

        return jsonify({
            "message": "User registered successfully",
            "uid": user.uid,
            "verifyEmailLink": verify_link
        }), 201

    except admin_auth.EmailAlreadyExistsError:
        return jsonify({"error": "Email already in use"}), 409
    except Exception as e:
        return jsonify({"error": "Internal server error", "details": str(e)}), 500
