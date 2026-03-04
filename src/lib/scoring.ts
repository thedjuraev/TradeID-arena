// ─── Season Score Formula ─────────────────────────────────
// score = ROI_90d × 1.0 − MaxDrawdown × 0.7 + Sharpe × 10 + ProfitFactor × 2

export interface TraderMetricsInput {
  roi90d: number;
  maxDrawdown90d: number;
  sharpe90d: number;
  profitFactor90d: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculateSeasonScore(metrics: TraderMetricsInput): number {
  const roi = clamp(metrics.roi90d, -100, 500);
  const dd = clamp(metrics.maxDrawdown90d, 0, 100);
  const sharpe = clamp(metrics.sharpe90d, -3, 10);
  const pf = clamp(metrics.profitFactor90d, 0, 10);

  const score = roi * 1.0 - dd * 0.7 + sharpe * 10 + pf * 2;

  // Округляем до 2 знаков
  return Math.round(score * 100) / 100;
}

// ─── Helpers ──────────────────────────────────────────────

export function formatROI(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

export function getRiskLabel(riskScore: number): { label: string; color: string } {
  if (riskScore <= 20) return { label: "Консервативный", color: "text-green-400" };
  if (riskScore <= 40) return { label: "Умеренный", color: "text-blue-400" };
  if (riskScore <= 60) return { label: "Средний", color: "text-yellow-400" };
  if (riskScore <= 80) return { label: "Агрессивный", color: "text-orange-400" };
  return { label: "Высокий риск", color: "text-red-400" };
}
