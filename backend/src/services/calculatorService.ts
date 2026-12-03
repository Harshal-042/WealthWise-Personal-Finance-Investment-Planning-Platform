export type CompoundingFrequency = 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';

const FREQ_MAP: Record<CompoundingFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  'half-yearly': 2,
  yearly: 1,
};

export function calculateSIP(
  monthlyInvestment: number,
  annualReturnPct: number,
  durationYears: number
) {
  const r = annualReturnPct / 100 / 12;
  const n = durationYears * 12;

  const schedule: Array<{ year: number; invested: number; value: number; returns: number }> = [];
  for (let year = 1; year <= durationYears; year++) {
    const months = year * 12;
    const invested = Math.round(monthlyInvestment * months);
    const value =
      r === 0
        ? invested
        : Math.round(monthlyInvestment * ((Math.pow(1 + r, months) - 1) / r) * (1 + r));
    schedule.push({
      year,
      invested,
      value,
      returns: Math.max(0, value - invested),
    });
  }

  const finalPoint = schedule[schedule.length - 1] ?? {
    invested: Math.round(monthlyInvestment * n),
    value: Math.round(monthlyInvestment * n),
    returns: 0,
  };

  return {
    totalInvested: finalPoint.invested,
    estimatedReturns: finalPoint.returns,
    maturityValue: finalPoint.value,
    assumptions: `Illustrative SIP compounding monthly at ${annualReturnPct}% p.a. over ${durationYears} years. Actual market-linked returns vary.`,
    schedule,
  };
}

export function calculateFD(
  principal: number,
  annualRatePct: number,
  durationYears: number,
  compoundingFrequency: CompoundingFrequency
) {
  const k = FREQ_MAP[compoundingFrequency];
  const r = annualRatePct / 100;
  const maturityAmount = Math.round(principal * Math.pow(1 + r / k, k * durationYears));
  const interestEarned = Math.max(0, maturityAmount - Math.round(principal));

  const wholeYears = Math.max(1, Math.ceil(durationYears));
  const schedule: Array<{ year: number; principal: number; value: number; interest: number }> = [];
  for (let yr = 1; yr <= wholeYears; yr++) {
    const t = Math.min(yr, durationYears);
    const val = Math.round(principal * Math.pow(1 + r / k, k * t));
    schedule.push({
      year: yr,
      principal: Math.round(principal),
      value: val,
      interest: Math.max(0, val - Math.round(principal)),
    });
  }

  return {
    principal: Math.round(principal),
    interestEarned,
    maturityAmount,
    assumptions: `Fixed Deposit compounded ${compoundingFrequency} at ${annualRatePct}% p.a. before applicable income tax or TDS.`,
    schedule,
  };
}

export function calculateCompoundInterest(
  principal: number,
  annualRatePct: number,
  durationYears: number,
  compoundingFrequency: CompoundingFrequency
) {
  const k = FREQ_MAP[compoundingFrequency];
  const r = annualRatePct / 100;
  const schedule: Array<{ year: number; principal: number; value: number; interest: number }> = [];

  for (let yr = 1; yr <= durationYears; yr++) {
    const val = Math.round(principal * Math.pow(1 + r / k, k * yr));
    schedule.push({
      year: yr,
      principal: Math.round(principal),
      value: val,
      interest: Math.max(0, val - Math.round(principal)),
    });
  }

  const finalPoint = schedule[schedule.length - 1] ?? {
    principal: Math.round(principal),
    value: Math.round(principal),
    interest: 0,
  };

  return {
    totalPrincipal: finalPoint.principal,
    compoundInterest: finalPoint.interest,
    finalAmount: finalPoint.value,
    assumptions: `Compound growth calculated ${compoundingFrequency} at ${annualRatePct}% p.a. over ${durationYears} years for educational illustration.`,
    schedule,
  };
}
