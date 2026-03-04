"use client";

import { useState, useEffect } from "react";

interface TraderAdmin {
  id: string;
  slug: string;
  displayName: string;
  marketType: string;
  verifiedStatus: string;
  createdAt: string;
  user: { name: string | null; email: string };
  metrics: {
    roi30d: number;
    roi90d: number;
    maxDrawdown90d: number;
    sharpe90d: number;
    profitFactor90d: number;
    winrate90d: number;
    riskScore: number;
    seasonScore: number;
  } | null;
}

export default function AdminTradersPage() {
  const [traders, setTraders] = useState<TraderAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [metricsForm, setMetricsForm] = useState({
    roi30d: 0, roi90d: 0, maxDrawdown90d: 0, sharpe90d: 0,
    profitFactor90d: 1, winrate90d: 0, riskScore: 50,
  });

  const fetchTraders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/traders");
      const data = await res.json();
      setTraders(data.data || []);
    } catch (err) {
      console.error("Failed to fetch traders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTraders(); }, []);

  const startEdit = (trader: TraderAdmin) => {
    setEditingId(trader.id);
    if (trader.metrics) {
      setMetricsForm({
        roi30d: trader.metrics.roi30d,
        roi90d: trader.metrics.roi90d,
        maxDrawdown90d: trader.metrics.maxDrawdown90d,
        sharpe90d: trader.metrics.sharpe90d,
        profitFactor90d: trader.metrics.profitFactor90d,
        winrate90d: trader.metrics.winrate90d,
        riskScore: trader.metrics.riskScore,
      });
    } else {
      setMetricsForm({ roi30d: 0, roi90d: 0, maxDrawdown90d: 0, sharpe90d: 0, profitFactor90d: 1, winrate90d: 0, riskScore: 50 });
    }
  };

  const saveMetrics = async (traderId: string) => {
    try {
      await fetch(`/api/v1/admin/traders/${traderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metrics: metricsForm }),
      });
      setEditingId(null);
      await fetchTraders();
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  const toggleVerification = async (traderId: string, current: string) => {
    const next = current === "VERIFIED" ? "UNVERIFIED" : "VERIFIED";
    try {
      await fetch(`/api/v1/admin/traders/${traderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verifiedStatus: next }),
      });
      await fetchTraders();
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  const verifiedColors: Record<string, string> = {
    VERIFIED: "text-green-400",
    PENDING: "text-yellow-400",
    UNVERIFIED: "text-slate-500",
  };

  if (loading) return <div className="text-center py-10 text-slate-500">Загрузка...</div>;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-black mb-6">Трейдеры</h1>

      <div className="space-y-4">
        {traders.map((trader) => (
          <div key={trader.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold">{trader.displayName}</h3>
                  <span className={`text-xs font-semibold ${verifiedColors[trader.verifiedStatus]}`}>
                    {trader.verifiedStatus}
                  </span>
                </div>
                <div className="text-xs text-slate-500 space-x-3">
                  <span>{trader.user.email}</span>
                  <span>{trader.marketType}</span>
                  <span>/{trader.slug}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleVerification(trader.id, trader.verifiedStatus)}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg font-medium"
                >
                  {trader.verifiedStatus === "VERIFIED" ? "Снять верификацию" : "Верифицировать"}
                </button>
                <button
                  onClick={() => editingId === trader.id ? setEditingId(null) : startEdit(trader)}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium"
                >
                  {editingId === trader.id ? "Отмена" : "Метрики"}
                </button>
              </div>
            </div>

            {/* Current metrics */}
            {trader.metrics && editingId !== trader.id && (
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2 mt-3">
                {[
                  { label: "ROI 30d", value: `${trader.metrics.roi30d.toFixed(1)}%` },
                  { label: "ROI 90d", value: `${trader.metrics.roi90d.toFixed(1)}%` },
                  { label: "Max DD", value: `${trader.metrics.maxDrawdown90d.toFixed(1)}%` },
                  { label: "Sharpe", value: trader.metrics.sharpe90d.toFixed(2) },
                  { label: "PF", value: trader.metrics.profitFactor90d.toFixed(2) },
                  { label: "Win Rate", value: `${trader.metrics.winrate90d.toFixed(0)}%` },
                  { label: "Risk", value: `${trader.metrics.riskScore}` },
                  { label: "Score", value: trader.metrics.seasonScore.toFixed(1) },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <div className="text-xs font-mono text-slate-300">{m.value}</div>
                    <div className="text-xs text-slate-600">{m.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit metrics form */}
            {editingId === trader.id && (
              <div className="mt-4 pt-4 border-t border-slate-800">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {(Object.keys(metricsForm) as Array<keyof typeof metricsForm>).map((field) => (
                    <div key={field}>
                      <label className="block text-xs text-slate-500 mb-1">{field}</label>
                      <input
                        type="number"
                        step="0.1"
                        className="input-field text-sm py-2"
                        value={metricsForm[field]}
                        onChange={(e) =>
                          setMetricsForm({ ...metricsForm, [field]: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => saveMetrics(trader.id)}
                  className="text-sm bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Сохранить метрики
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
