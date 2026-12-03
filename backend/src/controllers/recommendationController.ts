import { Response } from 'express';
import { FinancialProfile } from '../models/FinancialProfile.ts';
import { Recommendation } from '../models/Recommendation.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import { requestRecommendationsFromFlask } from '../services/flaskClient.ts';

export const generateRecommendation = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const profile = await FinancialProfile.findOne({ userId: req.user!.id }).lean();
    if (!profile) {
      throw new ApiError(
        400,
        'Please complete and save your Financial Profile before generating recommendations.'
      );
    }

    const flaskResult = await requestRecommendationsFromFlask({
      age: profile.age,
      monthlyIncome: profile.monthlyIncome,
      monthlyExpenses: profile.monthlyExpenses,
      existingSavings: profile.existingSavings,
      existingInvestments: profile.existingInvestments || 0,
      monthlyInvestableAmount: profile.monthlyInvestableAmount,
      riskAppetite: profile.riskAppetite,
      investmentHorizonYears: profile.investmentHorizonYears,
      primaryGoal: profile.primaryGoal,
      preferredInvestmentAmount: profile.preferredInvestmentAmount,
    });

    const saved = await Recommendation.create({
      userId: req.user!.id,
      profileSnapshot: {
        age: profile.age,
        monthlyIncome: profile.monthlyIncome,
        monthlyExpenses: profile.monthlyExpenses,
        existingSavings: profile.existingSavings,
        monthlyInvestableAmount: profile.monthlyInvestableAmount,
        riskAppetite: profile.riskAppetite,
        investmentHorizonYears: profile.investmentHorizonYears,
        primaryGoal: profile.primaryGoal,
        preferredInvestmentAmount: profile.preferredInvestmentAmount,
      },
      engineVersion: flaskResult.engineVersion,
      topRecommendations: flaskResult.topRecommendations,
      allScores: flaskResult.allScores,
      profileMetrics: flaskResult.profileMetrics,
      disclaimer: flaskResult.disclaimer,
    });

    res.status(201).json({
      success: true,
      recommendation: saved,
    });
  }
);

export const getLatestRecommendation = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const latest = await Recommendation.findOne({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({
      success: true,
      recommendation: latest || null,
    });
  }
);

export const getRecommendationHistory = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const history = await Recommendation.find({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean();
    res.json({
      success: true,
      history,
    });
  }
);
