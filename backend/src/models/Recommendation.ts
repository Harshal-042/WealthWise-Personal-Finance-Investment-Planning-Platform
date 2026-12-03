import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IRecommendationItem {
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
}

export interface IRecommendation extends Document {
  userId: Types.ObjectId;
  profileSnapshot: {
    age: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    existingSavings: number;
    monthlyInvestableAmount: number;
    riskAppetite: string;
    investmentHorizonYears: number;
    primaryGoal: string;
    preferredInvestmentAmount: number;
  };
  engineVersion: string;
  topRecommendations: IRecommendationItem[];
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
  createdAt: Date;
}

const recommendationSchema = new Schema<IRecommendation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    profileSnapshot: {
      age: Number,
      monthlyIncome: Number,
      monthlyExpenses: Number,
      existingSavings: Number,
      monthlyInvestableAmount: Number,
      riskAppetite: String,
      investmentHorizonYears: Number,
      primaryGoal: String,
      preferredInvestmentAmount: Number,
    },
    engineVersion: { type: String, required: true },
    topRecommendations: [
      {
        assetClass: { type: String, required: true },
        rank: { type: Number, required: true },
        suitabilityScore: { type: Number, required: true },
        riskLevel: { type: String, required: true },
        illustrativeReturnRange: { type: String, required: true },
        recommendedHorizon: { type: String, required: true },
        advantages: [{ type: String }],
        disadvantages: [{ type: String }],
        explanation: { type: String, required: true },
        factorBreakdown: {
          riskFit: Number,
          horizonFit: Number,
          capacityFit: Number,
          capitalFit: Number,
          goalAgeFit: Number,
        },
      },
    ],
    allScores: [
      {
        assetClass: String,
        suitabilityScore: Number,
        riskLevel: String,
      },
    ],
    profileMetrics: {
      monthlySurplus: Number,
      savingsRatePct: Number,
      emergencyBufferMonths: Number,
    },
    disclaimer: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Recommendation = mongoose.model<IRecommendation>(
  'Recommendation',
  recommendationSchema
);
