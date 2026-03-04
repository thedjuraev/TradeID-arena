"use client";

import Link from "next/link";
import { VerifiedBadge } from "../traders/VerifiedBadge";
import { formatROI } from "@/lib/scoring";
import { useState } from "react";

interface TraderRow {
  id: string;
  slug: string;
  displayName: string;
  marketType: string;
  verifiedStatus: string;
  metrics: {
    roi30d: number;
    roi90d: number;
    maxDrawdown90d: number;
    sharpe90d: number;
    profitFactor90d: number;
    winrate90d: number;
    seasonScore: number;
  } | null;
}

interface LeaderboardTableProps {
  traders: TraderRow[];
}

const marketLabels: Record<string, string> = {
  MOEX_PROP: "MOEX",
  CRYPTO: "Crypto",
  BROKER: "Broker",
};

export function LeaderboardTable({ traders }: LeaderboardTableProps) {
  const [filterMarket, setFilterMarket] = useState<string>("ALL");

  const filtered = filterMarket === "ALL"
    ? traders
    : traders.filter((t) => t.marketType === filterMarket);

  return (
    <div>
      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {["ALL", "MOEX_PROP", "CRYPTO", "BROKER"].map((m) => (
          <button
            key={m}
            onClick={() => setFilterMarket(m)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterMarket === m
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {m === "ALL" ? "Все" : marketLabels[m] || m}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold w-12">
                  #
                </th>
                <th className="text-left text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold">
                  Трейдер
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold">
                  ROI 90d
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold hidden md:table-cell">
                  Max DD
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold hidden md:table-cell">
                  Sharpe
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold hidden lg:table-cell">
                  PF
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold hidden lg:table-cell">
                  Win%
                </th>
                <th className="text-right text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((trader, idx) => {
                const m = trader.metrics;
                return (
                  <tr
                    key={trader.id}
                    className="border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500 font-bold">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/traders/${trader.slug}`}
                        className="flex items-center gap-2 hover:text-blue-400 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                          {trader.displayName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium">{trader.displayName}</span>
                            <VerifiedBadge status={trader.verifiedStatus} size="sm" />
                          </div>
                          <div className="text-xs text-slate-600">
                            {marketLabels[trader.marketType] || trader.marketType}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      <span className={m && m.roi90d >= 0 ? "text-green-400" : "text-red-400"}>
                        {m ? formatROI(m.roi90d) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400 hidden md:table-cell">
                      {m ? `${m.maxDrawdown90d.toFixed(1)}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400 hidden md:table-cell">
                      {m ? m.sharpe90d.toFixed(2) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400 hidden lg:table-cell">
                      {m ? m.profitFactor90d.toFixed(2) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-400 hidden lg:table-cell">
                      {m ? `${m.winrate90d.toFixed(0)}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-bold font-mono text-cyan-400">
                        {m ? m.seasonScore.toFixed(1) : "—"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-10 text-slate-500 text-sm">
            Нет трейдеров в этой категории
          </div>
        )}
      </div>
    </div>
  );
}
