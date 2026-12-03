"""Flask application factory for WealthWise recommendation service."""

from flask import Flask
from flask_cors import CORS
from .routes.health import health_bp
from .routes.recommendations import recommendations_bp


def create_app() -> Flask:
    app = Flask(__name__)
    # Internal service: allow localhost Express backend calls
    CORS(app, resources={r"/*": {"origins": ["http://127.0.0.1:3000", "http://localhost:3000"]}})
    app.register_blueprint(health_bp)
    app.register_blueprint(recommendations_bp)
    return app
