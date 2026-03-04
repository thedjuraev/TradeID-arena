import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Сезоны — TradeID Arena",
  description: "Сезонные соревнования трейдеров TradeID Arena",
};

async function getSeasons() {
  return prisma.season.findMany({
    orderBy: { startDate: "desc" },
    include: {
      _count: { select: { participations: true } },
    },
  });
}

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  ACTIVE: { label: "Активен", color: "text-green-400 border-green-500/30 bg-green-500/10", dot: "bg-green-400 animate-pulse" },
  UPCOMING: { label: "Скоро", color: "text-blue-400 border-blue-500/30 bg-blue-500/10", dot: "bg-blue-400" },
  FINISHED: { label: "Завершён", color: "text-slate-400 border-slate-500/30 bg-slate-500/10", dot: "bg-slate-400" },
};

export default async function SeasonsPage() {
  const seasons = await getSeasons();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2">
          Сезоны <span className="gradient-text">TradeID Arena</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Каждый сезон — 90 дней соревнований с верифицированными результатами.
        </p>
      </div>

      <div className="space-y-4">
        {seasons.map((season) => {
          const config = statusConfig[season.status] || statusConfig.UPCOMING;
          return (
            <div
              key={season.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 card-hover"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-xl font-black">{season.name}</h2>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${config.color}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                      {config.label}
                    </span>
                  </div>
                  {season.description && (
                    <p className="text-sm text-slate-400 mb-3">{season.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>
                      {new Date(season.startDate).toLocaleDateString("ru-RU")} —{" "}
                      {new Date(season.endDate).toLocaleDateString("ru-RU")}
                    </span>
                    <span>{season._count.participations} участников</span>
                  </div>
                </div>

                {season.status === "ACTIVE" && (
                  <div className="shrink-0">
                    <div className="text-xs text-slate-500 mb-1">Участников</div>
                    <div className="text-3xl font-black text-blue-400">
                      {season._count.participations}
                    </div>
                  </div>
                )}
              </div>

              {season.rules && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <details className="group">
                    <summary className="text-sm text-slate-400 cursor-pointer hover:text-white transition-colors">
                      Правила сезона ▾
                    </summary>
                    <div className="mt-3 text-sm text-slate-400 leading-relaxed whitespace-pre-line">
                      {season.rules}
                    </div>
                  </details>
                </div>
              )}
            </div>
          );
        })}

        {seasons.length === 0 && (
          <div className="text-center py-20 text-slate-500">
            <div className="text-4xl mb-4">📅</div>
            <p>Сезоны скоро начнутся</p>
          </div>
        )}
      </div>
    </div>
  );
}
