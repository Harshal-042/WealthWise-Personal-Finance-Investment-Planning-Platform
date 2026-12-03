"""Deterministic, rule-based investment suitability scoring and ranking engine."""

from typing import Any, Dict, List
from .config import ASSET_CLASSES, DEFAULT_SCORING_WEIGHTS, ENGINE_VERSION


def _clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return max(low, min(high, value))


def _horizon_score(asset_name: str, horizon: int) -> float:
    if asset_name == "Fixed Deposits":
        if horizon <= 2:
            return 96.0
        if horizon <= 4:
            return 82.0
        if horizon <= 7:
            return 58.0
        return 38.0
    if asset_name == "Bonds":
        if horizon == 1:
            return 64.0
        if 2 <= horizon <= 5:
            return 92.0
        if horizon <= 10:
            return 78.0
        return 62.0
    if asset_name == "Gold":
        if horizon <= 2:
            return 52.0
        if 3 <= horizon <= 8:
            return 86.0
        return 76.0
    if asset_name == "Mutual Funds":
        if horizon == 1:
            return 44.0
        if horizon == 2:
            return 64.0
        if 3 <= horizon <= 5:
            return 84.0
        return 96.0
    if asset_name == "Stock Market":
        if horizon <= 2:
            return 22.0
        if horizon <= 4:
            return 48.0
        if horizon <= 7:
            return 80.0
        return 96.0
    return 50.0


def _capacity_score(
    asset_name: str,
    emergency_months: float,
    savings_rate: float,
    monthly_surplus: float,
) -> float:
    """Assess liquidity cushion and surplus resilience."""
    low_buffer = emergency_months < 3.0
    strong_buffer = emergency_months >= 6.0 and savings_rate >= 0.25
    tight_cashflow = monthly_surplus <= 0 or savings_rate < 0.10

    if asset_name == "Fixed Deposits":
        if low_buffer or tight_cashflow:
            return 95.0
        if strong_buffer:
            return 60.0
        return 76.0

    if asset_name == "Bonds":
        if low_buffer:
            return 72.0
        if strong_buffer:
            return 78.0
        return 82.0

    if asset_name == "Gold":
        if low_buffer:
            return 58.0
        if strong_buffer:
            return 76.0
        return 72.0

    if asset_name == "Mutual Funds":
        if tight_cashflow:
            return 48.0
        if low_buffer:
            return 64.0
        if strong_buffer:
            return 94.0
        return 82.0

    if asset_name == "Stock Market":
        if tight_cashflow or emergency_months < 2.0:
            return 25.0
        if low_buffer:
            return 44.0
        if strong_buffer:
            return 94.0
        return 72.0

    return 50.0


def _capital_score(
    asset_name: str,
    monthly_investable: float,
    preferred_amount: float,
) -> float:
    """Assess suitability for SIP vs lump-sum allocation sizes (INR)."""
    has_meaningful_sip = monthly_investable >= 2000
    has_lump_sum = preferred_amount >= 25000
    large_lump_sum = preferred_amount >= 100000

    if asset_name == "Fixed Deposits":
        if large_lump_sum and monthly_investable < 5000:
            return 92.0
        if has_lump_sum:
            return 82.0
        return 66.0

    if asset_name == "Bonds":
        if large_lump_sum:
            return 90.0
        if preferred_amount >= 10000:
            return 78.0
        return 54.0

    if asset_name == "Gold":
        if preferred_amount >= 5000 or monthly_investable >= 1500:
            return 78.0
        return 64.0

    if asset_name == "Mutual Funds":
        if has_meaningful_sip:
            return 95.0
        if preferred_amount >= 5000:
            return 84.0
        return 74.0

    if asset_name == "Stock Market":
        if large_lump_sum and monthly_investable >= 10000:
            return 88.0
        if preferred_amount >= 25000 or monthly_investable >= 5000:
            return 74.0
        return 46.0

    return 50.0


def _goal_age_score(asset_name: str, age: int, primary_goal: str) -> float:
    """Combine life-stage age guidance with stated financial goal."""
    score = 68.0

    # Goal adjustments
    goal_matrix = {
        "Emergency Fund": {
            "Fixed Deposits": 98,
            "Bonds": 74,
            "Gold": 48,
            "Mutual Funds": 45,
            "Stock Market": 15,
        },
        "Home Purchase": {
            "Fixed Deposits": 80,
            "Bonds": 86,
            "Gold": 66,
            "Mutual Funds": 82,
            "Stock Market": 52,
        },
        "Education": {
            "Fixed Deposits": 72,
            "Bonds": 84,
            "Gold": 64,
            "Mutual Funds": 90,
            "Stock Market": 60,
        },
        "Tax Saving": {
            "Fixed Deposits": 76,
            "Bonds": 70,
            "Gold": 45,
            "Mutual Funds": 94,
            "Stock Market": 64,
        },
        "Wealth Creation": {
            "Fixed Deposits": 42,
            "Bonds": 62,
            "Gold": 70,
            "Mutual Funds": 94,
            "Stock Market": 94,
        },
        "Retirement": {
            "Fixed Deposits": 56,
            "Bonds": 78,
            "Gold": 72,
            "Mutual Funds": 92,
            "Stock Market": 82,
        },
        "General Planning": {
            "Fixed Deposits": 74,
            "Bonds": 78,
            "Gold": 72,
            "Mutual Funds": 86,
            "Stock Market": 68,
        },
    }
    score = float(goal_matrix.get(primary_goal, goal_matrix["General Planning"]).get(asset_name, 65))

    # Age adjustments
    if age >= 55:
        if asset_name in ("Fixed Deposits", "Bonds"):
            score += 10
        elif asset_name == "Stock Market":
            score -= 18
        elif asset_name == "Mutual Funds":
            score -= 6
    elif age <= 32:
        if asset_name in ("Mutual Funds", "Stock Market"):
            score += 6
        elif asset_name == "Fixed Deposits" and primary_goal != "Emergency Fund":
            score -= 6

    return _clamp(score)


def _format_inr(amount: float) -> str:
    return f"₹{int(round(amount)):,}"


def _build_explanation(
    asset_name: str,
    profile: Dict[str, Any],
    emergency_months: float,
    savings_rate_pct: float,
) -> str:
    risk = profile["riskAppetite"]
    horizon = profile["investmentHorizonYears"]
    goal = profile["primaryGoal"]
    monthly_inv = _format_inr(profile["monthlyInvestableAmount"])

    if asset_name == "Fixed Deposits":
        if emergency_months < 3.0:
            return (
                f"With roughly {emergency_months:.1f} months of expenses in existing savings and a primary goal of "
                f"{goal}, Fixed Deposits provide immediate capital safety and predictable liquidity before taking higher market risk."
            )
        return (
            f"Aligned with your {risk.lower()} risk preference and {horizon}-year horizon for {goal}, "
            f"Fixed Deposits anchor your portfolio with steady, predictable returns."
        )

    if asset_name == "Bonds":
        return (
            f"Bonds complement your {horizon}-year timeframe and {risk.lower()} risk profile by delivering "
            f"scheduled interest payouts with significantly lower volatility than direct equities."
        )

    if asset_name == "Gold":
        return (
            f"Adding a measured Gold allocation helps hedge inflation over your {horizon}-year horizon while "
            f"diversifying your existing portfolio against equity downturns."
        )

    if asset_name == "Mutual Funds":
        return (
            f"Your monthly investable capacity of {monthly_inv} ({savings_rate_pct:.0f}% savings rate) and "
            f"{horizon}-year horizon align strongly with diversified Mutual Funds via disciplined SIP contributions."
        )

    # Stock Market
    return (
        f"Because you have a {risk.lower()} risk appetite, a {horizon}-year investment horizon, and an established "
        f"savings buffer ({emergency_months:.1f} months of expenses), direct equities can support long-term growth for {goal}."
    )


def evaluate_profile(
    profile: Dict[str, Any],
    weights: Dict[str, float] | None = None,
) -> Dict[str, Any]:
    """Evaluate all 5 asset classes deterministically and return ranked top 3."""
    active_weights = weights or DEFAULT_SCORING_WEIGHTS

    income = profile["monthlyIncome"]
    expenses = profile["monthlyExpenses"]
    existing_savings = profile["existingSavings"]
    monthly_investable = profile["monthlyInvestableAmount"]
    preferred_amount = profile["preferredInvestmentAmount"]
    risk = profile["riskAppetite"]
    horizon = profile["investmentHorizonYears"]
    age = profile["age"]
    primary_goal = profile["primaryGoal"]

    monthly_surplus = max(0.0, income - expenses)
    savings_rate = (monthly_surplus / income) if income > 0 else 0.0
    savings_rate_pct = savings_rate * 100.0
    emergency_months = existing_savings / max(expenses, 1000.0)

    evaluated: List[Dict[str, Any]] = []

    for asset_name, meta in ASSET_CLASSES.items():
        risk_fit = float(meta["riskCompat"][risk])
        horizon_fit = _horizon_score(asset_name, horizon)
        capacity_fit = _capacity_score(asset_name, emergency_months, savings_rate, monthly_surplus)
        capital_fit = _capital_score(asset_name, monthly_investable, preferred_amount)
        goal_age_fit = _goal_age_score(asset_name, age, primary_goal)

        weighted_score = (
            risk_fit * active_weights["riskFit"]
            + horizon_fit * active_weights["horizonFit"]
            + capacity_fit * active_weights["capacityFit"]
            + capital_fit * active_weights["capitalFit"]
            + goal_age_fit * active_weights["goalAgeFit"]
        )
        final_score = round(_clamp(weighted_score), 1)

        evaluated.append(
            {
                "assetClass": asset_name,
                "suitabilityScore": final_score,
                "riskLevel": meta["riskLevel"],
                "illustrativeReturnRange": meta["illustrativeReturnRange"],
                "recommendedHorizon": meta["recommendedHorizon"],
                "advantages": meta["advantages"],
                "disadvantages": meta["disadvantages"],
                "explanation": _build_explanation(asset_name, profile, emergency_months, savings_rate_pct),
                "factorBreakdown": {
                    "riskFit": round(risk_fit, 1),
                    "horizonFit": round(horizon_fit, 1),
                    "capacityFit": round(capacity_fit, 1),
                    "capitalFit": round(capital_fit, 1),
                    "goalAgeFit": round(goal_age_fit, 1),
                },
            }
        )

    # Deterministic tie-breaker: descending score, then alphabetical assetClass
    evaluated.sort(key=lambda item: (-item["suitabilityScore"], item["assetClass"]))

    top_three = []
    for idx, item in enumerate(evaluated[:3], start=1):
        ranked_item = dict(item)
        ranked_item["rank"] = idx
        top_three.append(ranked_item)

    all_scores = [
        {
            "assetClass": item["assetClass"],
            "suitabilityScore": item["suitabilityScore"],
            "riskLevel": item["riskLevel"],
        }
        for item in evaluated
    ]

    return {
        "engineVersion": ENGINE_VERSION,
        "topRecommendations": top_three,
        "allScores": all_scores,
        "profileMetrics": {
            "monthlySurplus": round(monthly_surplus, 2),
            "savingsRatePct": round(savings_rate_pct, 1),
            "emergencyBufferMonths": round(emergency_months, 1),
        },
        "disclaimer": (
            "Educational suitability analysis based on illustrative assumptions. "
            "Not certified investment advice or a guarantee of market returns."
        ),
    }
