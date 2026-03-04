import Link from "next/link";
import { VerifiedBadge } from "./VerifiedBadge";
import { formatROI } from "@/lib/scoring";

interface TraderCardProps {
  trader: {
    id: string;
    slug: string;
    displayName: string;
    marketType: string;
    verifiedStatus: string;
    metrics: {
      roi90d: number;
      seasonScore: number;
      maxDrawdown90d: number;
      winrate90d: number;
    } | null;
  };
  rank?: number;
}

const marketLabels: Record<string, string> = {
  MOEX_PROP: "MOEX",
  CRYPTO: "Crypto",
  BROKER: "Broker",
};

export function TraderCard({ trader, rank }: TraderCardProps) {
  const m = trader.metrics;

  return (
    <Link
      href={`/traders/${trader.slug}`}
      className="block bg-slate-900 border border-slate-800 rounded-2xl p-5 card-hover"
    >
      <div className="flex items-start gap-3 mb-4">
        {/* Rank/Avatar */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-lg font-black text-white shrink-0">
          {rank ? `#${rank}` : trader.displayName.charAt(0)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-bold truncate">{trader.displayName}</h3>
            <VerifiedBadge status={trader.verifiedStatus} size="sm" />
          </div>
          <span className="text-xs text-slate-500">
            {marketLabels[trader.marketType] || trader.marketType}
          </span>
        </div>
      </div>

      {m ? (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-slate-500 mb-0.5">ROI 90d</div>
            <div
              className={`text-sm font-bold font-mono ${
                m.roi90d >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              {formatROI(m.roi90d)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-0.5">Score</div>
            <div className="text-sm font-bold font-mono text-cyan-400">
              {m.seasonScore.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-0.5">Max DD</div>
            <div className="text-sm font-mono text-slate-300">
              {m.maxDrawdown90d.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-0.5">Win Rate</div>
            <div className="text-sm font-mono text-slate-300">
              {m.winrate90d.toFixed(0)}%
            </div>
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-600 text-center py-3">
          Метрики не добавлены
        </div>
      )}
    </Link>
  );
}
