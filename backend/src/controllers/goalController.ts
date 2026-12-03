import { Response } from 'express';
import { Goal, IGoal } from '../models/Goal.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import { goalContributionSchema, goalCreateSchema } from '../validators/schemas.ts';

function enrichGoal(goal: IGoal | Record<string, unknown>) {
  const g = goal as {
    _id: unknown;
    title: string;
    category: string;
    targetAmount: number;
    currentSavedAmount: number;
    monthlyContribution: number;
    targetDate: Date;
    contributions?: Array<{ amount: number; note?: string; date: Date }>;
    createdAt?: Date;
    updatedAt?: Date;
  };
  const remaining = Math.max(0, g.targetAmount - g.currentSavedAmount);
  const progressPct =
    g.targetAmount > 0
      ? Number(Math.min(100, (g.currentSavedAmount / g.targetAmount) * 100).toFixed(1))
      : 0;

  let estimatedMonthsRemaining: number | null = null;
  if (remaining === 0) {
    estimatedMonthsRemaining = 0;
  } else if (g.monthlyContribution > 0) {
    estimatedMonthsRemaining = Math.ceil(remaining / g.monthlyContribution);
  }

  return {
    ...g,
    id: String(g._id),
    remainingAmount: remaining,
    progressPct,
    estimatedMonthsRemaining,
  };
}

export const listGoals = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const goals = await Goal.find({ userId: req.user!.id }).sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    goals: goals.map((g) => enrichGoal(g)),
  });
});

export const createGoal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const parsed = goalCreateSchema.parse(req.body);
  const goal = await Goal.create({
    userId: req.user!.id,
    title: parsed.title,
    category: parsed.category,
    targetAmount: parsed.targetAmount,
    currentSavedAmount: parsed.currentSavedAmount,
    monthlyContribution: parsed.monthlyContribution,
    targetDate: new Date(parsed.targetDate),
    contributions:
      parsed.currentSavedAmount > 0
        ? [{ amount: parsed.currentSavedAmount, note: 'Initial allocation', date: new Date() }]
        : [],
  });

  res.status(201).json({
    success: true,
    goal: enrichGoal(goal.toObject()),
  });
});

export const updateGoal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const parsed = goalCreateSchema.parse(req.body);
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    {
      title: parsed.title,
      category: parsed.category,
      targetAmount: parsed.targetAmount,
      currentSavedAmount: parsed.currentSavedAmount,
      monthlyContribution: parsed.monthlyContribution,
      targetDate: new Date(parsed.targetDate),
    },
    { returnDocument: 'after', runValidators: true }
  );

  if (!goal) {
    throw new ApiError(404, 'Financial goal not found');
  }

  res.json({
    success: true,
    goal: enrichGoal(goal.toObject()),
  });
});

export const contributeToGoal = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = goalContributionSchema.parse(req.body);
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!goal) {
      throw new ApiError(404, 'Financial goal not found');
    }

    goal.currentSavedAmount += parsed.amount;
    goal.contributions.push({
      amount: parsed.amount,
      note: parsed.note || 'Manual contribution',
      date: new Date(),
    });
    await goal.save();

    res.json({
      success: true,
      goal: enrichGoal(goal.toObject()),
    });
  }
);

export const deleteGoal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
  if (!deleted) {
    throw new ApiError(404, 'Financial goal not found');
  }
  res.json({ success: true });
});
