import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TraderCard } from "@/components/traders/TraderCard";
import { Disclaimer } from "@/components/layout/Disclaimer";

export const dynamic = "force-dynamic";

async function getTopTraders() {
  return prisma.trader.findMany({
    where: { isPublic: true },
    include: {
      metrics: true,
      user: { select: { name: true, email: true } },
    },
    orderBy: { metrics: { seasonScore: "desc" } },
    take: 6,
  });
}

async function getStats() {
  const [tradersCount, companiesCount, seasonsCount] = await Promise.all([
    prisma.trader.count(),
    prisma.company.count({ where: { isActive: true } }),
    prisma.season.count(),
  ]);
  return { tradersCount, companiesCount, seasonsCount };
}

export default async function HomePage() {
  const [topTraders, stats] = await Promise.all([getTopTraders(), getStats()]);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/30 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-sm text-blue-400 mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Season #1 — Active
          </div>

          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
            Верифицированный рейтинг
            <br />
            <span className="gradient-text">трейдеров России</span>
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            TradeID Arena — первая платформа, где торговые результаты проверяются
            модераторами. Аналог FaceIT для трейдинга. Докажи, что ты лучший.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply" className="btn-primary text-lg px-8 py-3">
              Подать заявку
            </Link>
            <Link href="/leaderboard" className="btn-secondary text-lg px-8 py-3">
              Посмотреть рейтинг
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-12">
            {[
              { label: "Трейдеров", value: stats.tradersCount },
              { label: "Партнёров", value: stats.companiesCount },
              { label: "Сезонов", value: stats.seasonsCount },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-black text-white">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-black text-center mb-10">
          Как это <span className="gradient-text">работает</span>
        </h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            {
              step: "01",
              title: "Подай заявку",
              desc: "Заполни форму с описанием своего опыта и торговых результатов",
              icon: "📝",
            },
            {
              step: "02",
              title: "Пройди модерацию",
              desc: "Наша команда проверит твои данные и торговую историю",
              icon: "🔍",
            },
            {
              step: "03",
              title: "Получи профиль",
              desc: "Верифицированный профиль с реальными метриками",
              icon: "✅",
            },
            {
              step: "04",
              title: "Соревнуйся",
              desc: "Участвуй в сезонах и поднимайся в рейтинге",
              icon: "🏆",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 card-hover text-center"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <div className="text-xs text-blue-400 font-bold mb-2 tracking-wider">
                ШАГ {item.step}
              </div>
              <h3 className="font-bold mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Traders */}
      {topTraders.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black">
              Топ <span className="gradient-text">трейдеры</span>
            </h2>
            <Link
              href="/leaderboard"
              className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
            >
              Все трейдеры →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {topTraders.map((trader, idx) => (
              <TraderCard key={trader.id} trader={trader} rank={idx + 1} />
            ))}
          </div>
        </section>
      )}

      {/* Scoring formula */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <h2 className="text-xl font-black mb-4">
            Формула <span className="gradient-text">рейтинга</span>
          </h2>
          <code className="text-lg md:text-xl text-cyan-400 font-mono font-bold">
            Score = ROI × 1.0 − MaxDD × 0.7 + Sharpe × 10 + PF × 2
          </code>
          <p className="text-sm text-slate-500 mt-4 max-w-lg mx-auto">
            Рейтинг учитывает не только доходность, но и риски. Трейдеры с
            низкой просадкой и высоким Sharpe получают преимущество.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-blue-950 to-slate-900 border border-blue-800/30 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-black mb-4">
            Готов доказать свои результаты?
          </h2>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            Присоединяйся к TradeID Arena и стань частью первого
            верифицированного рейтинга трейдеров.
          </p>
          <Link href="/apply" className="btn-primary text-lg px-8 py-3">
            Подать заявку бесплатно
          </Link>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <Disclaimer />
      </section>
    </div>
  );
}
