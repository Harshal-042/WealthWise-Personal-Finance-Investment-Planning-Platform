"""Input validation schema for financial profile payloads."""

from typing import Any, Dict, Tuple

ALLOWED_RISK_APPETITES = {"Low", "Moderate", "High"}
ALLOWED_GOALS = {
    "Emergency Fund",
    "Retirement",
    "Wealth Creation",
    "Home Purchase",
    "Education",
    "Tax Saving",
    "General Planning",
}


class ValidationError(Exception):
    """Raised when an incoming financial profile payload is incomplete or invalid."""

    def __init__(self, errors: Dict[str, str]):
        super().__init__("Invalid financial profile input")
        self.errors = errors


def _to_number(value: Any, field: str, errors: Dict[str, str], min_val: float = 0.0, max_val: float | None = None) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        errors[field] = f"{field} must be a numeric value"
        return 0.0
    num = float(value)
    if num != num or num in (float("inf"), float("-inf")):
        errors[field] = f"{field} must be a finite number"
        return 0.0
    if num < min_val:
        errors[field] = f"{field} must be at least {min_val}"
        return 0.0
    if max_val is not None and num > max_val:
        errors[field] = f"{field} must be at most {max_val}"
        return 0.0
    return num


def validate_profile_payload(payload: Any) -> Dict[str, Any]:
    """Validate and normalize the incoming financial profile dictionary."""
    if not isinstance(payload, dict):
        raise ValidationError({"body": "Request body must be a JSON object"})

    errors: Dict[str, str] = {}

    age = _to_number(payload.get("age"), "age", errors, min_val=18, max_val=100)
    monthly_income = _to_number(payload.get("monthlyIncome"), "monthlyIncome", errors, min_val=1000, max_val=100_000_000)
    monthly_expenses = _to_number(payload.get("monthlyExpenses"), "monthlyExpenses", errors, min_val=0, max_val=100_000_000)
    existing_savings = _to_number(payload.get("existingSavings"), "existingSavings", errors, min_val=0, max_val=1_000_000_000)

    existing_inv_raw = payload.get("existingInvestments", 0)
    existing_investments = _to_number(existing_inv_raw, "existingInvestments", errors, min_val=0, max_val=1_000_000_000)

    monthly_investable = _to_number(
        payload.get("monthlyInvestableAmount"), "monthlyInvestableAmount", errors, min_val=0, max_val=100_000_000
    )
    horizon_years = _to_number(
        payload.get("investmentHorizonYears"), "investmentHorizonYears", errors, min_val=1, max_val=40
    )
    preferred_amount = _to_number(
        payload.get("preferredInvestmentAmount"), "preferredInvestmentAmount", errors, min_val=0, max_val=1_000_000_000
    )

    risk_appetite = payload.get("riskAppetite")
    if not isinstance(risk_appetite, str) or risk_appetite not in ALLOWED_RISK_APPETITES:
        errors["riskAppetite"] = "riskAppetite must be one of: Low, Moderate, High"

    primary_goal = payload.get("primaryGoal", "General Planning")
    if not isinstance(primary_goal, str) or primary_goal not in ALLOWED_GOALS:
        errors["primaryGoal"] = (
            "primaryGoal must be one of: " + ", ".join(sorted(ALLOWED_GOALS))
        )

    if errors:
        raise ValidationError(errors)

    return {
        "age": int(round(age)),
        "monthlyIncome": monthly_income,
        "monthlyExpenses": monthly_expenses,
        "existingSavings": existing_savings,
        "existingInvestments": existing_investments,
        "monthlyInvestableAmount": monthly_investable,
        "riskAppetite": risk_appetite,
        "investmentHorizonYears": int(round(horizon_years)),
        "primaryGoal": primary_goal,
        "preferredInvestmentAmount": preferred_amount,
    }
