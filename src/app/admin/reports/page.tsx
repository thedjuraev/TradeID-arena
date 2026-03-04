"use client";

import { useState, useEffect } from "react";

interface ReportData {
  companyId: string;
  companyName: string;
  totalClicks: number;
  uniqueUsers: number;
  totalApplications: number;
  clicksLast7d: number;
  clicksLast30d: number;
}

export default function AdminReportsPage() {
  const [report, setReport] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/admin/reports")
      .then((r) => r.json())
      .then((d) => setReport(d.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = () => {
    window.open("/api/v1/admin/reports?format=csv", "_blank");
  };

  if (loading) return <div className="text-center py-10 text-slate-500">Загрузка...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Отчёты</h1>
        <button
          onClick={handleExportCSV}
          className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold"
        >
          Экспорт CSV
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              {["Компания", "Кликов всего", "Уник. юзеров", "За 7 дней", "За 30 дней", "Заявок"].map((h) => (
                <th key={h} className="text-left text-xs text-slate-500 uppercase tracking-wider px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {report.map((r) => (
              <tr key={r.companyId} className="border-b border-slate-800/50 hover:bg-slate-800/40">
                <td className="px-4 py-3 font-medium">{r.companyName}</td>
                <td className="px-4 py-3 font-mono">{r.totalClicks}</td>
                <td className="px-4 py-3 font-mono">{r.uniqueUsers}</td>
                <td className="px-4 py-3 font-mono">{r.clicksLast7d}</td>
                <td className="px-4 py-3 font-mono">{r.clicksLast30d}</td>
                <td className="px-4 py-3 font-mono">{r.totalApplications}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {report.length === 0 && (
          <div className="text-center py-10 text-slate-500">Нет данных</div>
        )}
      </div>
    </div>
  );
}
