"""Service layer orchestrating validation and recommendation scoring."""

from typing import Any, Dict
from ..schemas.profile_schema import validate_profile_payload
from ..algorithms.scoring_engine import evaluate_profile


def generate_recommendations(raw_payload: Any) -> Dict[str, Any]:
    validated = validate_profile_payload(raw_payload)
    return evaluate_profile(validated)
