import { Response } from 'express';
import { FinancialProfile } from '../models/FinancialProfile.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { asyncHandler } from '../middleware/errorHandler.ts';
import { financialProfileSchema } from '../validators/schemas.ts';

export const getFinancialProfile = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const profile = await FinancialProfile.findOne({ userId: req.user!.id }).lean();
    res.json({
      success: true,
      profile: profile || null,
    });
  }
);

export const upsertFinancialProfile = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = financialProfileSchema.parse(req.body);
    const profile = await FinancialProfile.findOneAndUpdate(
      { userId: req.user!.id },
      { ...parsed, userId: req.user!.id },
      { returnDocument: 'after', upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      profile,
    });
  }
);
