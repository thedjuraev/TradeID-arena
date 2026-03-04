import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { TraderMetricsDisplay } from "@/components/traders/TraderMetrics";
import { VerifiedBadge } from "@/components/traders/VerifiedBadge";
import { Disclaimer } from "@/components/layout/Disclaimer";
import type { Metadata } from "next";

export const revalidate = 60;

interface TraderPageProps {
  params: { slug: string };
}

async function getTrader(slug: string) {
  return prisma.trader.findUnique({
    where: { slug },
    include: {
      metrics: true,
      user: { select: { name: true, email: true, createdAt: true } },
      seasonParticipations: {
        include: { season: { select: { name: true, status: true } } },
      },
    },
  });
}

export async function generateMetadata({ params }: TraderPageProps): Promise<Metadata> {
  const trader = await getTrader(params.slug);
  if (!trader) return { title: "Трейдер не найден" };

  return {
    title: `${trader.displayName} — TradeID Arena`,
    description: trader.bio || `Профиль трейдера ${trader.displayName} на TradeID Arena`,
  };
}

const marketLabels: Record<string, string> = {
  MOEX_PROP: "MOEX Prop Trading",
  CRYPTO: "Криптовалюты",
  BROKER: "Брокерский счёт",
};

export default async function TraderPage({ params }: TraderPageProps) {
  const trader = await getTrader(params.slug);

  if (!trader || !trader.isPublic) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
      {/* Profile header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex items-start gap-4 md:gap-6">
          {/* Avatar */}
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-2xl md:text-3xl font-black text-white shrink-0">
            {trader.displayName.charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl md:text-2xl font-black truncate">
                {trader.displayName}
              </h1>
              <VerifiedBadge status={trader.verifiedStatus} />
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full">
                {marketLabels[trader.marketType] || trader.marketType}
              </span>
              {trader.seasonParticipations.map((sp) => (
                <span
                  key={sp.id}
                  className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full"
                >
                  {sp.season.name}
                </span>
              ))}
            </div>

            {trader.bio && (
              <p className="text-sm text-slate-400 leading-relaxed">{trader.bio}</p>
            )}

            {/* Links */}
            <div className="flex flex-wrap gap-3 mt-3">
              {trader.telegramHandle && (
                <a
                  href={`https://t.me/${trader.telegramHandle.replace("@", "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-500 hover:text-blue-400 transition-colors"
                >
                  Telegram: {trader.telegramHandle}
                </a>
              )}
              {trader.journalUrl && (
                <a
                  href={trader.journalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-500 hover:text-blue-400 transition-colors"
                >
                  Торговый журнал →
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      {trader.metrics ? (
        <TraderMetricsDisplay metrics={trader.metrics} />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-500">Метрики ещё не добавлены</p>
          <p className="text-xs text-slate-600 mt-1">
            Администратор добавит результаты после верификации
          </p>
        </div>
      )}

      {/* Member since */}
      <div className="flex items-center justify-between mt-6 text-xs text-slate-600">
        <span>
          На платформе с{" "}
          {new Date(trader.createdAt).toLocaleDateString("ru-RU", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <span>ID: {trader.id.slice(0, 8)}</span>
      </div>

      <Disclaimer compact className="mt-8" />
    </div>
  );
}
