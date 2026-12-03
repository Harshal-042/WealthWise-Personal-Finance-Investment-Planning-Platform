import { Response } from 'express';
import { FinancialProfile } from '../models/FinancialProfile.ts';
import { Goal } from '../models/Goal.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { asyncHandler } from '../middleware/errorHandler.ts';
import { calculateFinancialHealth } from '../services/financialHealthService.ts';

export const getFinancialHealth = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const profile = await FinancialProfile.findOne({ userId: req.user!.id });
    if (!profile) {
      res.json({
        success: true,
        report: null,
        message: 'Complete your financial profile to view your Financial Health Score.',
      });
      return;
    }

    const goals = await Goal.find({ userId: req.user!.id });
    const report = calculateFinancialHealth(profile, goals);

    res.json({
      success: true,
      report,
    });
  }
);
