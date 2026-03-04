import { prisma } from "@/lib/prisma";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { Disclaimer } from "@/components/layout/Disclaimer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Лидерборд — TradeID Arena",
  description: "Рейтинг лучших верифицированных трейдеров по Season Score",
};

async function getLeaderboard() {
  return prisma.trader.findMany({
    where: { isPublic: true },
    include: {
      metrics: true,
      user: { select: { name: true } },
    },
    orderBy: { metrics: { seasonScore: "desc" } },
  });
}

export default async function LeaderboardPage() {
  const traders = await getLeaderboard();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2">
          Лидерборд <span className="gradient-text">Season #1</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Рейтинг трейдеров на основе верифицированных торговых результатов.
          Обновляется каждые 60 секунд.
        </p>
      </div>

      {/* Formula hint */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-500">Формула:</span>
          <code className="text-cyan-400 font-mono text-xs">
            Score = ROI×1.0 − DD×0.7 + Sharpe×10 + PF×2
          </code>
        </div>
      </div>

      {/* Table */}
      {traders.length > 0 ? (
        <LeaderboardTable traders={traders} />
      ) : (
        <div className="text-center py-20 text-slate-500">
          <div className="text-4xl mb-4">🏆</div>
          <p>Пока нет трейдеров в рейтинге</p>
        </div>
      )}

      {/* Disclaimer */}
      <Disclaimer compact className="mt-8" />
    </div>
  );
}
