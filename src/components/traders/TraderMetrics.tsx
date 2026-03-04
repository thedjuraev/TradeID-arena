import { formatROI, getRiskLabel } from "@/lib/scoring";

interface TraderMetricsDisplayProps {
  metrics: {
    roi30d: number;
    roi90d: number;
    maxDrawdown90d: number;
    sharpe90d: number;
    profitFactor90d: number;
    winrate90d: number;
    riskScore: number;
    seasonScore: number;
  };
}

export function TraderMetricsDisplay({ metrics: m }: TraderMetricsDisplayProps) {
  const risk = getRiskLabel(m.riskScore);

  return (
    <div className="space-y-4">
      {/* Season Score highlight */}
      <div className="bg-gradient-to-r from-blue-950 to-slate-900 border border-blue-800/30 rounded-2xl p-6 text-center">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">
          Season Score
        </div>
        <div className="text-4xl font-black text-cyan-400 font-mono">
          {m.seasonScore.toFixed(1)}
        </div>
        <div className="text-xs text-slate-500 mt-2 font-mono">
          ROI×1.0 − DD×0.7 + Sharpe×10 + PF×2
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* ROI 30d */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">ROI 30 дней</div>
          <div
            className={`text-xl font-black font-mono ${
              m.roi30d >= 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {formatROI(m.roi30d)}
          </div>
        </div>

        {/* ROI 90d */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">ROI 90 дней</div>
          <div
            className={`text-xl font-black font-mono ${
              m.roi90d >= 0 ? "text-green-400" : "text-red-400"
            }`}
          >
            {formatROI(m.roi90d)}
          </div>
        </div>

        {/* Max Drawdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Макс. просадка</div>
          <div className="text-xl font-black font-mono text-orange-400">
            {m.maxDrawdown90d.toFixed(1)}%
          </div>
        </div>

        {/* Sharpe */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Sharpe Ratio</div>
          <div className="text-xl font-black font-mono text-blue-400">
            {m.sharpe90d.toFixed(2)}
          </div>
        </div>

        {/* Profit Factor */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Profit Factor</div>
          <div className="text-xl font-black font-mono text-white">
            {m.profitFactor90d.toFixed(2)}
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Win Rate</div>
          <div className="text-xl font-black font-mono text-white">
            {m.winrate90d.toFixed(0)}%
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2">
            <div
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${m.winrate90d}%` }}
            />
          </div>
        </div>

        {/* Risk Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 col-span-2">
          <div className="text-xs text-slate-500 mb-1">Риск-профиль</div>
          <div className="flex items-center gap-3">
            <div className={`text-xl font-black font-mono ${risk.color}`}>
              {m.riskScore}/100
            </div>
            <span className={`text-sm font-medium ${risk.color}`}>
              {risk.label}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2">
            <div
              className={`h-full rounded-full ${
                m.riskScore <= 30
                  ? "bg-green-500"
                  : m.riskScore <= 60
                  ? "bg-yellow-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${m.riskScore}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
