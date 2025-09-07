# disease_meta.py
"""
Reads disease metadata from Firestore:

Collections:
- diseasesdefinition                 -> docId = disease name, field: description (string)
- tomato_disease_recommendation      -> docId = disease name, fields "1","2","3"... or 'items' array

GET /diseases/<name>
  Returns: { disease, description, recommendations: [str, ...] }
"""
from flask import Blueprint, jsonify
from connection import db

disease_meta_bp = Blueprint("diseases", __name__)

def _to_recommendations(doc_data) -> list[str]:
    if not doc_data:
        return []
    # Prefer explicit array
    items = doc_data.get("items")
    if isinstance(items, list):
        return [str(x).strip() for x in items if str(x).strip()]
    # Numeric keys: "1","2","3",...
    numeric = []
    for k, v in doc_data.items():
        if isinstance(k, str) and k.strip().isdigit():
            try:
                numeric.append((int(k.strip()), str(v)))
            except Exception:
                pass
    if numeric:
        numeric.sort(key=lambda t: t[0])
        return [s.strip() for _, s in numeric if s and s.strip()]
    # Fallback: any primitive values
    return [str(v).strip() for v in doc_data.values() if isinstance(v, (str, int, float)) and str(v).strip()]

@disease_meta_bp.get("/<path:name>")
def get_meta(name: str):
    disease = name  # doc IDs match model labels, e.g. "Tomato_Bacterial_spot"

    # Description
    desc_doc = db.collection("diseasesdefinition").document(disease).get()
    description = ""
    if desc_doc.exists:
        description = str((desc_doc.to_dict() or {}).get("description") or "")

    # Recommendations
    rec_doc = db.collection("tomato_disease_recommendation").document(disease).get()
    recommendations = _to_recommendations(rec_doc.to_dict() if rec_doc.exists else {})

    return jsonify({
        "disease": disease,
        "description": description,
        "recommendations": recommendations
    })
