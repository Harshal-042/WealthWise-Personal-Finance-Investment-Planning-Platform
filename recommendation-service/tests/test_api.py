"""Integration tests for Flask recommendation HTTP endpoints."""

from app import create_app


def test_health_endpoint():
    app = create_app()
    client = app.test_client()
    res = client.get("/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"


def test_generate_endpoint_success_and_error():
    app = create_app()
    client = app.test_client()

    bad_res = client.post("/api/recommendations/generate", json={"age": 15})
    assert bad_res.status_code == 400

    good_res = client.post(
        "/api/recommendations/generate",
        json={
            "age": 32,
            "monthlyIncome": 110000,
            "monthlyExpenses": 48000,
            "existingSavings": 300000,
            "existingInvestments": 150000,
            "monthlyInvestableAmount": 35000,
            "riskAppetite": "Moderate",
            "investmentHorizonYears": 7,
            "primaryGoal": "Wealth Creation",
            "preferredInvestmentAmount": 50000,
        },
    )
    assert good_res.status_code == 200
    body = good_res.get_json()
    assert len(body["topRecommendations"]) == 3
    assert body["topRecommendations"][0]["rank"] == 1
