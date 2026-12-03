import axios from 'axios';
import { env } from '../config/env.ts';
import { ApiError } from '../middleware/errorHandler.ts';

export interface FlaskProfilePayload {
  age: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingSavings: number;
  existingInvestments: number;
  monthlyInvestableAmount: number;
  riskAppetite: 'Low' | 'Moderate' | 'High';
  investmentHorizonYears: number;
  primaryGoal: string;
  preferredInvestmentAmount: number;
}

export interface FlaskRecommendationResponse {
  engineVersion: string;
  topRecommendations: Array<{
    assetClass: string;
    rank: number;
    suitabilityScore: number;
    riskLevel: string;
    illustrativeReturnRange: string;
    recommendedHorizon: string;
    advantages: string[];
    disadvantages: string[];
    explanation: string;
    factorBreakdown: {
      riskFit: number;
      horizonFit: number;
      capacityFit: number;
      capitalFit: number;
      goalAgeFit: number;
    };
  }>;
  allScores: Array<{
    assetClass: string;
    suitabilityScore: number;
    riskLevel: string;
  }>;
  profileMetrics: {
    monthlySurplus: number;
    savingsRatePct: number;
    emergencyBufferMonths: number;
  };
  disclaimer: string;
}

export async function checkFlaskHealth(): Promise<{ status: string; engineVersion?: string }> {
  try {
    const res = await axios.get(`${env.flaskServiceUrl}/health`, { timeout: 2500 });
    return {
      status: res.data?.status === 'ok' ? 'connected' : 'degraded',
      engineVersion: res.data?.engineVersion,
    };
  } catch {
    return { status: 'unavailable' };
  }
}

export async function requestRecommendationsFromFlask(
  payload: FlaskProfilePayload
): Promise<FlaskRecommendationResponse> {
  try {
    const response = await axios.post<FlaskRecommendationResponse>(
      `${env.flaskServiceUrl}/api/recommendations/generate`,
      payload,
      {
        timeout: 6000,
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response) {
      const msg =
        (err.response.data as { error?: string })?.error ||
        'Recommendation service rejected the profile payload.';
      throw new ApiError(err.response.status >= 400 && err.response.status < 500 ? 400 : 502, msg);
    }
    throw new ApiError(
      503,
      'The Python recommendation engine is temporarily unavailable. Please ensure the recommendation service is running and try again.'
    );
  }
}
