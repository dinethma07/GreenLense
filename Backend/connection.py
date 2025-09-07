# connection.py
import os
import firebase_admin
from firebase_admin import credentials, auth as admin_auth, firestore

# Initialize Firebase Admin exactly once
if not firebase_admin._apps:
    # Prefer GOOGLE_APPLICATION_CREDENTIALS env var
    if os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
        cred = credentials.ApplicationDefault()
    else:
        # Fallback to local service account file
        cred_path = os.getenv("FIREBASE_SERVICE_ACCOUNT", "serviceAccountKey.json")
        cred = credentials.Certificate(cred_path)
    firebase_admin.initialize_app(cred)

# Expose handles
auth = admin_auth
db = firestore.client()
