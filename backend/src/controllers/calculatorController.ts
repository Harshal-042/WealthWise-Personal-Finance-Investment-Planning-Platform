import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.ts';
import {
  calculateCompoundInterest,
  calculateFD,
  calculateSIP,
} from '../services/calculatorService.ts';
import {
  compoundCalcSchema,
  fdCalcSchema,
  sipCalcSchema,
} from '../validators/schemas.ts';

export const sipCalculator = asyncHandler(async (req: Request, res: Response) => {
  const { monthlyInvestment, annualReturnPct, durationYears } = sipCalcSchema.parse(req.body);
  const result = calculateSIP(monthlyInvestment, annualReturnPct, durationYears);
  res.json({ success: true, result });
});

export const fdCalculator = asyncHandler(async (req: Request, res: Response) => {
  const { principal, annualRatePct, durationYears, compoundingFrequency } = fdCalcSchema.parse(
    req.body
  );
  const result = calculateFD(principal, annualRatePct, durationYears, compoundingFrequency);
  res.json({ success: true, result });
});

export const compoundCalculator = asyncHandler(async (req: Request, res: Response) => {
  const { principal, annualRatePct, durationYears, compoundingFrequency } =
    compoundCalcSchema.parse(req.body);
  const result = calculateCompoundInterest(
    principal,
    annualRatePct,
    durationYears,
    compoundingFrequency
  );
  res.json({ success: true, result });
});
