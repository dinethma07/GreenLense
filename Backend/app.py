# app.py
import os
import json
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify
import tensorflow as tf
# from flask_cors import CORS
from flask_cors import CORS, cross_origin


# -------- Config --------
MODEL_PATH = os.getenv("MODEL_PATH", "tomato_disease_vgg16_best.keras")  # or tomato_disease_vgg16_final.keras
LABELS_PATH = os.getenv("LABELS_PATH", "class_labels.json")
IMG_SIZE = (224, 224)

# -------- Load model & labels once --------
model = tf.keras.models.load_model(MODEL_PATH)

with open(LABELS_PATH, "r") as f:
    class_labels = json.load(f)              # {"class_name": idx, ...}
idx_to_class = {v: k for k, v in class_labels.items()}  # {idx: "class_name", ...}

# -------- Flask --------
app = Flask(__name__)


# Register auth blueprint (from user_registration.py)
from user_registration import auth_bp
app.register_blueprint(auth_bp)
# login (from login.py)
from login import auth_login_bp
app.register_blueprint(auth_login_bp)
#disease classification results
from diseaseresult import results_bp
app.register_blueprint(results_bp, url_prefix="/results")

from disease_meta import disease_meta_bp
app.register_blueprint(disease_meta_bp, url_prefix="/diseases")

from admin_routes import admin_bp
app.register_blueprint(admin_bp)

from auth_guard import require_auth
from chatbot import build_message



# NEW 👇 allow your React dev URL
CORS(
     app,
     resources={
         r"/*": {
             "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
             "allow_headers": [
                 "Content-Type",
                 "Authorization",
                 "X-Requested-With",
                 "Accept",
             ],
             "methods": ["GET", "POST", "OPTIONS", "PATCH", "DELETE", "PUT"],
             # Optional: cache preflight
             "max_age": 86400,
         }
     },
     supports_credentials=False,  # stays False since you auth via Bearer token
 )

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model_loaded": True, "num_classes": len(idx_to_class)})

def preprocess_image(file_storage) -> np.ndarray:
    """Read uploaded image, convert to RGB, resize, scale to [0,1], add batch dim."""
    image = Image.open(file_storage).convert("RGB").resize(IMG_SIZE)
    arr = np.array(image, dtype=np.float32) / 255.0
    arr = np.expand_dims(arr, axis=0)  # (1, H, W, 3)
    return arr

@app.route("/predict", methods=["POST"])
def predict():
    # Expecting multipart/form-data with key: "image"
    if "image" not in request.files:
        return jsonify({"error": "No image provided. Send as multipart/form-data with key 'image'."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename."}), 400

    try:
        x = preprocess_image(file)
        probs = model.predict(x, verbose=0)[0]     # shape: (num_classes,)
        top_idx = int(np.argmax(probs))
        top_class = idx_to_class[top_idx]
        top_conf = float(probs[top_idx])

        # Build per-class probabilities as {class_name: prob}
        per_class = {idx_to_class[i]: float(p) for i, p in enumerate(probs)}

        return jsonify({
            "predicted_class": top_class,
            "confidence": top_conf,
            "probabilities": per_class,
            "labels_index_map": class_labels  # optional: handy for debugging/clients
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500




@app.route("/chat", methods=["POST", "OPTIONS"])
@cross_origin(origins=["http://localhost:3000", "http://127.0.0.1:3000"],
              allow_headers=["Content-Type", "Authorization"],
              methods=["GET", "POST", "OPTIONS", "PATCH", "DELETE", "PUT"],
              max_age=86400)
@require_auth   # ⬅️ now only logged-in users can access
def chat():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json(force=True, silent=True) or {}
    user_msg = (data.get("message") or "").strip()
    session_id = data.get("sessionId") or ""

    if not user_msg:
        return jsonify({"error": "Empty message"}), 400

    # You can use request.user info in your bot if you want:
    # uid   = request.user["uid"]
    # email = request.user.get("email")

    payload = build_message(user_msg, session_id)

    # Optional: include user info back to the client
    payload["user"] = {
        "uid": request.user["uid"],
        "email": request.user.get("email"),
        "name": request.user.get("name"),
    }
    return jsonify(payload), 200

if __name__ == "__main__":
    # 0.0.0.0 to allow access from your LAN if needed
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=False)
