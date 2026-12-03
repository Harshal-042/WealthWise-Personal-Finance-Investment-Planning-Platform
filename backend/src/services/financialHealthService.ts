import { IFinancialProfile } from '../models/FinancialProfile.ts';
import { IGoal } from '../models/Goal.ts';

export interface FinancialHealthReport {
  overallScore: number;
  category: 'Strong' | 'Balanced' | 'Developing' | 'Needs Attention';
  savingsRatePct: number;
  expenseToIncomeRatioPct: number;
  monthlyInvestableSurplus: number;
  emergencyRunwayMonths: number;
  averageGoalProgressPct: number;
  positiveIndicators: string[];
  improvementAreas: string[];
  breakdown: {
    savingsDiscipline: number;
    expenseControl: number;
    emergencyReserve: number;
    goalAlignment: number;
    riskHorizonBalance: number;
  };
  methodologyNote: string;
}

export function calculateFinancialHealth(
  profile: IFinancialProfile,
  goals: IGoal[]
): FinancialHealthReport {
  const income = Math.max(profile.monthlyIncome, 1);
  const expenses = Math.max(profile.monthlyExpenses, 0);
  const monthlySurplus = Math.max(0, income - expenses);
  const savingsRatePct = Number(((monthlySurplus / income) * 100).toFixed(1));
  const expenseToIncomeRatioPct = Number(((expenses / income) * 100).toFixed(1));
  const emergencyRunwayMonths = Number(
    (profile.existingSavings / Math.max(expenses, 1000)).toFixed(1)
  );

  // 1. Savings discipline (0-25 pts)
  const savingsDiscipline = Math.min(25, Math.round((Math.min(savingsRatePct, 40) / 40) * 25));

  // 2. Expense control (0-20 pts)
  let expenseControl = 0;
  if (expenseToIncomeRatioPct <= 50) expenseControl = 20;
  else if (expenseToIncomeRatioPct <= 65) expenseControl = 16;
  else if (expenseToIncomeRatioPct <= 80) expenseControl = 11;
  else if (expenseToIncomeRatioPct <= 95) expenseControl = 5;

  // 3. Emergency reserve (0-25 pts): 6+ months = full 25 pts
  const emergencyReserve = Math.min(25, Math.round((Math.min(emergencyRunwayMonths, 6) / 6) * 25));

  // 4. Goal progress & planning habit (0-15 pts)
  let averageGoalProgressPct = 0;
  let goalAlignment = 4; // baseline for having a profile
  if (goals.length > 0) {
    const totalPct = goals.reduce((acc, g) => {
      const pct = g.targetAmount > 0 ? Math.min(100, (g.currentSavedAmount / g.targetAmount) * 100) : 0;
      return acc + pct;
    }, 0);
    averageGoalProgressPct = Number((totalPct / goals.length).toFixed(1));
    goalAlignment = Math.min(15, Math.round(7 + (averageGoalProgressPct / 100) * 8));
  }

  // 5. Risk & Horizon Alignment (0-15 pts)
  let riskHorizonBalance = 12;
  if (profile.riskAppetite === 'High' && profile.investmentHorizonYears < 3) {
    riskHorizonBalance = 5;
  } else if (profile.riskAppetite === 'High' && emergencyRunwayMonths < 3) {
    riskHorizonBalance = 7;
  } else if (profile.riskAppetite === 'Low' && profile.investmentHorizonYears >= 12) {
    riskHorizonBalance = 9;
  } else if (
    (profile.riskAppetite === 'Moderate' && profile.investmentHorizonYears >= 3) ||
    (profile.riskAppetite === 'High' && profile.investmentHorizonYears >= 5 && emergencyRunwayMonths >= 4) ||
    (profile.riskAppetite === 'Low' && profile.investmentHorizonYears <= 5)
  ) {
    riskHorizonBalance = 15;
  }

  const overallScore = Math.max(
    0,
    Math.min(
      100,
      savingsDiscipline + expenseControl + emergencyReserve + goalAlignment + riskHorizonBalance
    )
  );

  let category: FinancialHealthReport['category'] = 'Needs Attention';
  if (overallScore >= 80) category = 'Strong';
  else if (overallScore >= 60) category = 'Balanced';
  else if (overallScore >= 40) category = 'Developing';

  const positiveIndicators: string[] = [];
  const improvementAreas: string[] = [];

  if (savingsRatePct >= 25) {
    positiveIndicators.push(`Healthy ${savingsRatePct}% monthly savings rate above the 20% benchmark.`);
  } else if (savingsRatePct >= 15) {
    positiveIndicators.push(`Positive monthly surplus of ₹${Math.round(monthlySurplus).toLocaleString('en-IN')}.`);
  } else {
    improvementAreas.push(`Savings rate is ${savingsRatePct}%; trimming discretionary outflow can expand monthly surplus.`);
  }

  if (emergencyRunwayMonths >= 6) {
    positiveIndicators.push(`Strong emergency reserve covering ${emergencyRunwayMonths} months of expenses.`);
  } else if (emergencyRunwayMonths >= 3) {
    positiveIndicators.push(`Emergency buffer covers ${emergencyRunwayMonths} months; aiming for 6 months adds stability.`);
  } else {
    improvementAreas.push(`Emergency savings cover ${emergencyRunwayMonths} months; prioritize building 3–6 months of liquid reserves.`);
  }

  if (expenseToIncomeRatioPct <= 60) {
    positiveIndicators.push(`Disciplined expense-to-income ratio at ${expenseToIncomeRatioPct}%.`);
  } else if (expenseToIncomeRatioPct > 75) {
    improvementAreas.push(`Expenses consume ${expenseToIncomeRatioPct}% of monthly income, limiting compounding capacity.`);
  }

  if (goals.length > 0) {
    positiveIndicators.push(`Tracking ${goals.length} active financial goal${goals.length > 1 ? 's' : ''}.`);
  } else {
    improvementAreas.push('No active financial goals recorded yet; setting target milestones improves consistency.');
  }

  if (profile.riskAppetite === 'High' && profile.investmentHorizonYears < 3) {
    improvementAreas.push('High risk preference over a short (<3 year) horizon increases capital drawdown risk.');
  } else if (profile.riskAppetite === 'Low' && profile.investmentHorizonYears >= 10) {
    improvementAreas.push('Conservative risk posture over 10+ years may lag inflation on long-term goals.');
  }

  if (positiveIndicators.length === 0) {
    positiveIndicators.push('You have initiated structured financial tracking with a completed profile.');
  }

  return {
    overallScore,
    category,
    savingsRatePct,
    expenseToIncomeRatioPct,
    monthlyInvestableSurplus: Math.round(monthlySurplus),
    emergencyRunwayMonths,
    averageGoalProgressPct,
    positiveIndicators,
    improvementAreas,
    breakdown: {
      savingsDiscipline,
      expenseControl,
      emergencyReserve,
      goalAlignment,
      riskHorizonBalance,
    },
    methodologyNote:
      'Educational score combining savings rate (25 pts), expense ratio (20 pts), emergency runway (25 pts), goal tracking (15 pts), and risk-horizon alignment (15 pts). This is an informational benchmark, not a certified financial audit.',
  };
}
