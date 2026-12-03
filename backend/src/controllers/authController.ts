import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { env } from '../config/env.ts';
import { Advisor } from '../models/Advisor.ts';
import { Booking } from '../models/Booking.ts';
import { FinancialProfile } from '../models/FinancialProfile.ts';
import { Goal } from '../models/Goal.ts';
import { Recommendation } from '../models/Recommendation.ts';
import { User } from '../models/User.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import { requestRecommendationsFromFlask } from '../services/flaskClient.ts';
import {
  adminClaimSchema,
  loginSchema,
  registerSchema,
} from '../validators/schemas.ts';

function signToken(userId: string, role: 'user' | 'admin'): string {
  return jwt.sign({ sub: userId, role }, env.jwtSecret, {
    expiresIn: '7d',
  });
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const parsed = registerSchema.parse(req.body);
  const existing = await User.findOne({ email: parsed.email }).lean();
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(parsed.password, 12);
  const user = await User.create({
    name: parsed.name,
    email: parsed.email,
    passwordHash,
    role: 'user',
  });

  const token = signToken(String(user._id), user.role);
  res.status(201).json({
    success: true,
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const parsed = loginSchema.parse(req.body);
  const user = await User.findOne({ email: parsed.email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const valid = await bcrypt.compare(parsed.password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(String(user._id), user.role);
  res.json({
    success: true,
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export const adminStatus = asyncHandler(async (_req: Request, res: Response) => {
  const adminUser = await User.findOne({ role: 'admin' }).select('email name').lean();
  res.json({
    success: true,
    adminClaimed: Boolean(adminUser),
    adminEmailHint: adminUser?.email || null,
    passcodeConfigured: Boolean(env.adminPasscode),
  });
});

export const adminClaim = asyncHandler(async (req: Request, res: Response) => {
  const parsed = adminClaimSchema.parse(req.body);
  const adminCount = await User.countDocuments({ role: 'admin' });

  if (env.adminPasscode) {
    if (!parsed.passcode || !timingSafeMatch(parsed.passcode, env.adminPasscode)) {
      throw new ApiError(403, 'Invalid administrator bootstrap passcode.');
    }
  } else if (adminCount > 0) {
    throw new ApiError(
      403,
      'An administrator account has already been claimed. Please sign in with your admin credentials.'
    );
  }

  const existingEmail = await User.findOne({ email: parsed.email }).lean();
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(parsed.password, 12);
  const adminUser = await User.create({
    name: parsed.name,
    email: parsed.email,
    passwordHash,
    role: 'admin',
  });

  const token = signToken(String(adminUser._id), 'admin');
  res.status(201).json({
    success: true,
    token,
    user: {
      id: String(adminUser._id),
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
    },
  });
});

export const demoUserSession = asyncHandler(async (_req: Request, res: Response) => {
  const demoEmail = 'aarav.sharma@wealthwise.demo';
  const sessionPassword = `Demo-${crypto.randomBytes(6).toString('hex')}`;
  const passwordHash = await bcrypt.hash(sessionPassword, 10);

  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    user = await User.create({
      name: 'Aarav Sharma',
      email: demoEmail,
      passwordHash,
      role: 'user',
    });
  } else if (user.role !== 'user') {
    throw new ApiError(403, 'Demo endpoint is restricted to standard user accounts.');
  } else {
    user.passwordHash = passwordHash;
    await user.save();
  }

  const profilePayload = {
    age: 31,
    occupation: 'Senior Software Engineer',
    monthlyIncome: 125000,
    monthlyExpenses: 52000,
    existingSavings: 420000,
    existingInvestments: 310000,
    monthlyInvestableAmount: 45000,
    riskAppetite: 'Moderate' as const,
    investmentHorizonYears: 10,
    primaryGoal: 'Wealth Creation' as const,
    preferredInvestmentAmount: 100000,
  };

  await FinancialProfile.findOneAndUpdate(
    { userId: user._id },
    { ...profilePayload, userId: user._id },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );

  const existingGoalsCount = await Goal.countDocuments({ userId: user._id });
  if (existingGoalsCount === 0) {
    await Goal.insertMany([
      {
        userId: user._id,
        title: '6-Month Emergency Reserve',
        category: 'Emergency Fund',
        targetAmount: 360000,
        currentSavedAmount: 312000,
        monthlyContribution: 12000,
        targetDate: new Date(Date.now() + 150 * 86400 * 1000),
        contributions: [{ amount: 312000, note: 'Initial savings allocation', date: new Date() }],
      },
      {
        userId: user._id,
        title: 'Home Down Payment Corpus',
        category: 'Buying a House',
        targetAmount: 1800000,
        currentSavedAmount: 540000,
        monthlyContribution: 25000,
        targetDate: new Date(Date.now() + 1460 * 86400 * 1000),
        contributions: [{ amount: 540000, note: 'Accumulated housing corpus', date: new Date() }],
      },
      {
        userId: user._id,
        title: 'Long-Term Retirement Fund',
        category: 'Retirement',
        targetAmount: 5000000,
        currentSavedAmount: 650000,
        monthlyContribution: 18000,
        targetDate: new Date(Date.now() + 3650 * 86400 * 1000),
        contributions: [{ amount: 650000, note: 'Existing equity & PPF balance', date: new Date() }],
      },
    ]);
  }

  const existingBookings = await Booking.countDocuments({ userId: user._id });
  if (existingBookings === 0) {
    const advisor = await Advisor.findOne({ active: true }).lean();
    if (advisor) {
      await Booking.create({
        userId: user._id,
        advisorId: advisor._id,
        preferredDate: new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 10),
        timeSlot: advisor.availableSlots[0] || '10:00 AM',
        topic: 'Mutual Fund & Debt Allocation Review',
        notes: 'Evaluating 10-year home corpus vs retirement SIP split.',
        status: 'Pending',
        isDemoBooking: true,
      });
    }
  }

  const existingRecs = await Recommendation.countDocuments({ userId: user._id });
  if (existingRecs === 0) {
    try {
      const flaskResult = await requestRecommendationsFromFlask(profilePayload);
      await Recommendation.create({
        userId: user._id,
        profileSnapshot: profilePayload,
        engineVersion: flaskResult.engineVersion,
        topRecommendations: flaskResult.topRecommendations,
        allScores: flaskResult.allScores,
        profileMetrics: flaskResult.profileMetrics,
        disclaimer: flaskResult.disclaimer,
      });
    } catch {
      // If Flask is momentarily unavailable, user can still generate from workspace
    }
  }

  const token = signToken(String(user._id), 'user');
  res.json({
    success: true,
    token,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    demoCredentials: {
      email: demoEmail,
      temporaryPassword: sessionPassword,
    },
  });
});
