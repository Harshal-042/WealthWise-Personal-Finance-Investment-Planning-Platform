export function formatINR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatShortDate(dateInput: string | Date | undefined): string {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function extractApiError(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const resp = (err as { response?: { data?: { error?: string; details?: Record<string, string> } } }).response;
    if (resp?.data?.details) {
      const firstDetail = Object.values(resp.data.details)[0];
      if (firstDetail) return `${resp.data.error || 'Validation failed'}: ${firstDetail}`;
    }
    if (resp?.data?.error) return resp.data.error;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
