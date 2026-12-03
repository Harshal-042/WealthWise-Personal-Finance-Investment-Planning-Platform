"""Unit tests for the deterministic recommendation scoring engine."""

import copy
from app.algorithms.scoring_engine import evaluate_profile
from app.schemas.profile_schema import ValidationError, validate_profile_payload


CONSERVATIVE_PROFILE = {
    "age": 58,
    "monthlyIncome": 85000,
    "monthlyExpenses": 60000,
    "existingSavings": 150000,
    "existingInvestments": 200000,
    "monthlyInvestableAmount": 15000,
    "riskAppetite": "Low",
    "investmentHorizonYears": 2,
    "primaryGoal": "Emergency Fund",
    "preferredInvestmentAmount": 100000,
}

GROWTH_PROFILE = {
    "age": 27,
    "monthlyIncome": 140000,
    "monthlyExpenses": 50000,
    "existingSavings": 450000,
    "existingInvestments": 300000,
    "monthlyInvestableAmount": 50000,
    "riskAppetite": "High",
    "investmentHorizonYears": 12,
    "primaryGoal": "Wealth Creation",
    "preferredInvestmentAmount": 150000,
}


def test_deterministic_identical_inputs():
    r1 = evaluate_profile(copy.deepcopy(GROWTH_PROFILE))
    r2 = evaluate_profile(copy.deepcopy(GROWTH_PROFILE))
    assert r1 == r2


def test_conservative_vs_growth_recommendations_differ():
    conservative = evaluate_profile(CONSERVATIVE_PROFILE)
    growth = evaluate_profile(GROWTH_PROFILE)

    top_cons = [item["assetClass"] for item in conservative["topRecommendations"]]
    top_growth = [item["assetClass"] for item in growth["topRecommendations"]]

    assert top_cons[0] == "Fixed Deposits"
    assert "Stock Market" not in top_cons
    assert top_growth[0] in ("Mutual Funds", "Stock Market")
    assert "Stock Market" in top_growth


def test_returns_top_three_and_all_five_scores():
    result = evaluate_profile(GROWTH_PROFILE)
    assert len(result["topRecommendations"]) == 3
    assert len(result["allScores"]) == 5
    scores = [item["suitabilityScore"] for item in result["topRecommendations"]]
    assert scores == sorted(scores, reverse=True)


def test_validation_rejects_invalid_profile():
    bad = {"age": 12, "monthlyIncome": -500, "riskAppetite": "Extreme"}
    try:
        validate_profile_payload(bad)
        assert False, "Expected ValidationError"
    except ValidationError as exc:
        assert "age" in exc.errors
        assert "monthlyIncome" in exc.errors
        assert "riskAppetite" in exc.errors
