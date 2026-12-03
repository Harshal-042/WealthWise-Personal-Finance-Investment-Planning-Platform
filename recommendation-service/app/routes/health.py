"""Health check blueprint for the Flask recommendation microservice."""

from flask import Blueprint, jsonify
from ..algorithms.config import ENGINE_VERSION

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    return jsonify(
        {
            "status": "ok",
            "service": "wealthwise-recommendation-engine",
            "engineVersion": ENGINE_VERSION,
        }
    ), 200
