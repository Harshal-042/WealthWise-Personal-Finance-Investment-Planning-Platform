"""Recommendation API blueprint."""

from flask import Blueprint, jsonify, request
from ..schemas.profile_schema import ValidationError
from ..services.recommendation_service import generate_recommendations

recommendations_bp = Blueprint("recommendations", __name__)


@recommendations_bp.post("/api/recommendations/generate")
def generate():
    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"error": "Invalid or missing JSON payload"}), 400

    try:
        result = generate_recommendations(payload)
        return jsonify(result), 200
    except ValidationError as exc:
        return jsonify({"error": "Validation failed", "details": exc.errors}), 400
