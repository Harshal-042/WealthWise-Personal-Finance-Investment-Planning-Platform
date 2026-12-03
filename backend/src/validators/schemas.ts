import { z } from 'zod';
import { ARTICLE_CATEGORIES } from '../models/Article.ts';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email address required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address required').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(128),
});

export const adminClaimSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8, 'Admin password must be at least 8 characters').max(128),
  passcode: z.string().optional(),
});

export const updateProfileAccountSchema = z.object({
  name: z.string().trim().min(2).max(80),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export const financialProfileSchema = z
  .object({
    age: z.number().int().min(18, 'Minimum age is 18').max(100, 'Maximum age is 100'),
    occupation: z.string().trim().max(80).optional().default(''),
    monthlyIncome: z.number().min(1000, 'Monthly income must be at least ₹1,000').max(100_000_000),
    monthlyExpenses: z.number().min(0, 'Monthly expenses cannot be negative').max(100_000_000),
    existingSavings: z.number().min(0, 'Existing savings cannot be negative').max(1_000_000_000),
    existingInvestments: z.number().min(0).max(1_000_000_000).optional().default(0),
    monthlyInvestableAmount: z.number().min(0, 'Investable amount cannot be negative').max(100_000_000),
    riskAppetite: z.enum(['Low', 'Moderate', 'High']),
    investmentHorizonYears: z.number().int().min(1, 'Minimum horizon is 1 year').max(40, 'Maximum horizon is 40 years'),
    primaryGoal: z.enum([
      'Emergency Fund',
      'Retirement',
      'Wealth Creation',
      'Home Purchase',
      'Education',
      'Tax Saving',
      'General Planning',
    ]),
    preferredInvestmentAmount: z.number().min(0).max(1_000_000_000),
  })
  .refine(
    (data) => data.monthlyInvestableAmount <= data.monthlyIncome,
    {
      message: 'Monthly investable amount cannot exceed monthly income',
      path: ['monthlyInvestableAmount'],
    }
  );

export const goalCreateSchema = z.object({
  title: z.string().trim().min(2, 'Goal title must be at least 2 characters').max(100),
  category: z.enum([
    'Emergency Fund',
    'Higher Education',
    'Buying a House',
    'Retirement',
    'Travel',
    'Other',
  ]),
  targetAmount: z.number().min(500, 'Target amount must be at least ₹500').max(1_000_000_000),
  currentSavedAmount: z.number().min(0).max(1_000_000_000).default(0),
  monthlyContribution: z.number().min(0).max(100_000_000).default(0),
  targetDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Valid target date is required',
  }),
});

export const goalContributionSchema = z.object({
  amount: z.number().min(1, 'Contribution must be at least ₹1').max(1_000_000_000),
  note: z.string().trim().max(160).optional().default(''),
});

export const sipCalcSchema = z.object({
  monthlyInvestment: z.number().min(100, 'Minimum SIP is ₹100').max(10_000_000),
  annualReturnPct: z.number().min(0.1).max(35),
  durationYears: z.number().int().min(1).max(40),
});

export const fdCalcSchema = z.object({
  principal: z.number().min(1000, 'Minimum principal is ₹1,000').max(1_000_000_000),
  annualRatePct: z.number().min(0.5).max(20),
  durationYears: z.number().min(0.5).max(30),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'half-yearly', 'yearly']),
});

export const compoundCalcSchema = z.object({
  principal: z.number().min(500, 'Minimum principal is ₹500').max(1_000_000_000),
  annualRatePct: z.number().min(0.1).max(35),
  durationYears: z.number().int().min(1).max(40),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'half-yearly', 'yearly']),
});

export const articleSchema = z.object({
  title: z.string().trim().min(4).max(150),
  category: z.enum(ARTICLE_CATEGORIES),
  summary: z.string().trim().min(10).max(400),
  content: z.string().trim().min(40),
  readTimeMinutes: z.number().int().min(1).max(30).default(4),
  published: z.boolean().default(true),
  authorName: z.string().trim().min(2).max(80).default('WealthWise Editorial Team'),
});

export const advisorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  specialization: z.string().trim().min(3).max(120),
  experienceYears: z.number().int().min(1).max(50),
  bio: z.string().trim().min(10).max(600),
  avatarUrl: z.string().trim().max(300).optional().default(''),
  availableSlots: z.array(z.string().trim().min(3)).min(1),
  active: z.boolean().default(true),
});

export const bookingCreateSchema = z.object({
  advisorId: z.string().trim().min(10),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  timeSlot: z.string().trim().min(3).max(40),
  topic: z.string().trim().min(3).max(140),
  notes: z.string().trim().max(500).optional().default(''),
});

export const bookingStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed (Demo)', 'Completed (Demo)', 'Cancelled']),
});
