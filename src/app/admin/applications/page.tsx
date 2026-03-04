"use client";

import { useState, useEffect, useCallback } from "react";

interface Application {
  id: string;
  name: string;
  email: string;
  telegram: string;
  experience: string;
  marketType: string;
  resultsUrl: string | null;
  comment: string | null;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  company: { name: string } | null;
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/applications?status=${filter}`);
      const data = await res.json();
      setApplications(data.data || []);
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleAction = async (id: string, status: string, reviewNote?: string) => {
    setActionLoading(id);
    try {
      await fetch(`/api/v1/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reviewNote }),
      });
      await fetchApplications();
    } catch (err) {
      console.error("Action failed:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    APPROVED: "bg-green-500/10 text-green-400 border-green-500/30",
    REJECTED: "bg-red-500/10 text-red-400 border-red-500/30",
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Заявки</h1>
        <div className="flex gap-2">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filter === s
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {s === "ALL" ? "Все" : s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-500">Загрузка...</div>
      ) : applications.length === 0 ? (
        <div className="text-center py-10 text-slate-500">Нет заявок</div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold">{app.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${
                        statusColors[app.status] || ""
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 space-x-3">
                    <span>{app.email}</span>
                    <span>{app.telegram}</span>
                    <span>{app.marketType}</span>
                    <span>Опыт: {app.experience}</span>
                  </div>
                </div>
                <div className="text-xs text-slate-600">
                  {new Date(app.createdAt).toLocaleDateString("ru-RU")}
                </div>
              </div>

              {app.company && (
                <div className="text-xs text-slate-500 mb-2">
                  Партнёр: <span className="text-slate-400">{app.company.name}</span>
                </div>
              )}

              {app.resultsUrl && (
                <div className="text-xs mb-2">
                  <a
                    href={app.resultsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    Результаты →
                  </a>
                </div>
              )}

              {app.comment && (
                <p className="text-sm text-slate-400 mb-3">{app.comment}</p>
              )}

              {app.reviewNote && (
                <div className="text-xs text-slate-500 mb-3 bg-slate-800 rounded-lg p-2">
                  Заметка: {app.reviewNote}
                </div>
              )}

              {app.status === "PENDING" && (
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleAction(app.id, "APPROVED")}
                    disabled={actionLoading === app.id}
                    className="text-xs bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg font-semibold disabled:opacity-50"
                  >
                    Одобрить
                  </button>
                  <button
                    onClick={() => {
                      const note = prompt("Причина отклонения:");
                      if (note !== null) handleAction(app.id, "REJECTED", note);
                    }}
                    disabled={actionLoading === app.id}
                    className="text-xs bg-red-600 hover:bg-red-500 text-white px-4 py-1.5 rounded-lg font-semibold disabled:opacity-50"
                  >
                    Отклонить
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
