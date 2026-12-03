import mongoose, { Document, Schema, Types } from 'mongoose';

export type RiskAppetite = 'Low' | 'Moderate' | 'High';
export type PrimaryGoal =
  | 'Emergency Fund'
  | 'Retirement'
  | 'Wealth Creation'
  | 'Home Purchase'
  | 'Education'
  | 'Tax Saving'
  | 'General Planning';

export interface IFinancialProfile extends Document {
  userId: Types.ObjectId;
  age: number;
  occupation?: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingSavings: number;
  existingInvestments: number;
  monthlyInvestableAmount: number;
  riskAppetite: RiskAppetite;
  investmentHorizonYears: number;
  primaryGoal: PrimaryGoal;
  preferredInvestmentAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

const financialProfileSchema = new Schema<IFinancialProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    age: { type: Number, required: true, min: 18, max: 100 },
    occupation: { type: String, trim: true, maxlength: 80, default: '' },
    monthlyIncome: { type: Number, required: true, min: 1000 },
    monthlyExpenses: { type: Number, required: true, min: 0 },
    existingSavings: { type: Number, required: true, min: 0 },
    existingInvestments: { type: Number, default: 0, min: 0 },
    monthlyInvestableAmount: { type: Number, required: true, min: 0 },
    riskAppetite: {
      type: String,
      enum: ['Low', 'Moderate', 'High'],
      required: true,
    },
    investmentHorizonYears: { type: Number, required: true, min: 1, max: 40 },
    primaryGoal: {
      type: String,
      enum: [
        'Emergency Fund',
        'Retirement',
        'Wealth Creation',
        'Home Purchase',
        'Education',
        'Tax Saving',
        'General Planning',
      ],
      required: true,
    },
    preferredInvestmentAmount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const FinancialProfile = mongoose.model<IFinancialProfile>(
  'FinancialProfile',
  financialProfileSchema
);
