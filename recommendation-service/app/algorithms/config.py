"""Configurable weights and illustrative asset-class definitions."""

ENGINE_VERSION = "1.0.0"

DEFAULT_SCORING_WEIGHTS = {
    "riskFit": 0.32,
    "horizonFit": 0.26,
    "capacityFit": 0.18,
    "capitalFit": 0.14,
    "goalAgeFit": 0.10,
}

ASSET_CLASSES = {
    "Fixed Deposits": {
        "riskLevel": "Low",
        "illustrativeReturnRange": "6.5% – 7.5% p.a. (illustrative)",
        "recommendedHorizon": "6 months – 3 years",
        "advantages": [
            "Predictable principal protection with predetermined interest rates",
            "High liquidity with sweep-in or premature withdrawal options",
            "Suitable for short-term targets and emergency reserve parking",
        ],
        "disadvantages": [
            "Interest is taxed at your marginal income slab rate",
            "Post-tax returns may barely match long-term inflation",
            "Premature closure can incur a minor interest penalty",
        ],
        "riskCompat": {"Low": 98, "Moderate": 70, "High": 38},
    },
    "Bonds": {
        "riskLevel": "Low-Moderate",
        "illustrativeReturnRange": "7.0% – 8.5% p.a. (illustrative)",
        "recommendedHorizon": "2 – 5 years",
        "advantages": [
            "Regular coupon income with lower volatility than listed equities",
            "Access to sovereign G-Secs, RBI Floating Rate Bonds, and high-rated PSU debt",
            "Stabilizes overall portfolio drawdowns during equity downturns",
        ],
        "disadvantages": [
            "Long-duration bonds carry interest-rate sensitivity if sold early",
            "Secondary market liquidity varies for corporate issuances",
            "Lower long-term real wealth compounding compared with equity funds",
        ],
        "riskCompat": {"Low": 86, "Moderate": 85, "High": 55},
    },
    "Gold": {
        "riskLevel": "Moderate",
        "illustrativeReturnRange": "7.5% – 9.5% p.a. (illustrative)",
        "recommendedHorizon": "3 – 8 years",
        "advantages": [
            "Acts as a portfolio hedge against inflation and currency depreciation",
            "Low correlation with equity cycles during periods of market stress",
            "Accessible via Gold ETFs or digital instruments without physical storage costs",
        ],
        "disadvantages": [
            "Produces no recurring dividend or interest cash flow",
            "Can experience multi-year flat price phases",
            "Best used as a 10%–15% diversifier rather than a sole growth engine",
        ],
        "riskCompat": {"Low": 68, "Moderate": 82, "High": 72},
    },
    "Mutual Funds": {
        "riskLevel": "Moderate",
        "illustrativeReturnRange": "10.0% – 13.0% p.a. (illustrative)",
        "recommendedHorizon": "3 – 10+ years",
        "advantages": [
            "Professional diversification across large-cap, flexi-cap, or hybrid baskets",
            "Ideal for disciplined monthly Systematic Investment Plans (SIPs) from ₹500",
            "Wide range of categories from conservative hybrid to equity index funds",
        ],
        "disadvantages": [
            "Market-linked fluctuations mean short-term values can decline",
            "Annual expense ratios reduce gross fund returns",
            "Requires patience through market cycles to realize compounding",
        ],
        "riskCompat": {"Low": 48, "Moderate": 95, "High": 88},
    },
    "Stock Market": {
        "riskLevel": "High",
        "illustrativeReturnRange": "12.0% – 15.0%+ p.a. (illustrative, high variance)",
        "recommendedHorizon": "5 – 15+ years",
        "advantages": [
            "Highest long-term inflation-beating wealth creation potential",
            "Direct ownership in businesses with potential dividend income",
            "Full control over sector selection and holding periods",
        ],
        "disadvantages": [
            "Significant short-term price volatility and drawdown risk",
            "Requires ongoing research, emotional discipline, and time",
            "Concentration risk if invested without adequate diversification",
        ],
        "riskCompat": {"Low": 20, "Moderate": 65, "High": 96},
    },
}
