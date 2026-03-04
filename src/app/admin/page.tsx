import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard — TradeID Arena",
};

async function getDashboardStats() {
  const [
    totalUsers,
    totalTraders,
    verifiedTraders,
    pendingApplications,
    totalApplications,
    totalCompanies,
    totalClicks,
    recentLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.trader.count(),
    prisma.trader.count({ where: { verifiedStatus: "VERIFIED" } }),
    prisma.application.count({ where: { status: "PENDING" } }),
    prisma.application.count(),
    prisma.company.count(),
    prisma.companyClick.count(),
    prisma.adminLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { name: true, email: true } } },
    }),
  ]);

  return {
    totalUsers,
    totalTraders,
    verifiedTraders,
    pendingApplications,
    totalApplications,
    totalCompanies,
    totalClicks,
    recentLogs,
  };
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-black mb-6">Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Пользователей", value: stats.totalUsers, color: "text-blue-400" },
          { label: "Трейдеров", value: stats.totalTraders, color: "text-cyan-400" },
          { label: "Верифицированных", value: stats.verifiedTraders, color: "text-green-400" },
          { label: "Заявок (ожидание)", value: stats.pendingApplications, color: "text-yellow-400" },
          { label: "Всего заявок", value: stats.totalApplications, color: "text-slate-400" },
          { label: "Компаний", value: stats.totalCompanies, color: "text-purple-400" },
          { label: "Кликов по реф.", value: stats.totalClicks, color: "text-orange-400" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4"
          >
            <div className={`text-2xl font-black font-mono ${stat.color}`}>
              {stat.value}
            </div>
            <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent admin actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Последние действия
        </h2>
        {stats.recentLogs.length > 0 ? (
          <div className="space-y-3">
            {stats.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-sm border-b border-slate-800 pb-2 last:border-0"
              >
                <div>
                  <span className="text-slate-300 font-medium">{log.action}</span>
                  <span className="text-slate-600 mx-2">→</span>
                  <span className="text-slate-500">{log.targetType}:{log.targetId.slice(0, 8)}</span>
                </div>
                <div className="text-xs text-slate-600">
                  {log.actor.name || log.actor.email} · {new Date(log.createdAt).toLocaleString("ru-RU")}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600">Нет действий</p>
        )}
      </div>
    </div>
  );
}
