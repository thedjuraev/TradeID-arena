"use client";

import { useState, useEffect } from "react";

interface CompanyAdmin {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  websiteUrl: string;
  referralLink: string;
  referralCode: string | null;
  isActive: boolean;
  sortOrder: number;
  tags: string[];
  _count: { clicks: number };
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<CompanyAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "", slug: "", description: "", websiteUrl: "", referralLink: "",
    referralCode: "", tags: [] as string[], sortOrder: 0,
  });

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/companies");
      const data = await res.json();
      setCompanies(data.data || []);
    } catch (err) {
      console.error("Failed to fetch companies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/v1/admin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setShowForm(false);
      setForm({ name: "", slug: "", description: "", websiteUrl: "", referralLink: "", referralCode: "", tags: [], sortOrder: 0 });
      await fetchCompanies();
    } catch (err) {
      console.error("Create failed:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить компанию?")) return;
    try {
      await fetch(`/api/v1/admin/companies/${id}`, { method: "DELETE" });
      await fetchCompanies();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await fetch(`/api/v1/admin/companies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      });
      await fetchCompanies();
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  if (loading) return <div className="text-center py-10 text-slate-500">Загрузка...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black">Компании</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold"
        >
          {showForm ? "Отмена" : "+ Добавить"}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Название" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="input-field" placeholder="slug (латиница, дефисы)" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            <input className="input-field" placeholder="URL сайта" type="url" required value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} />
            <input className="input-field" placeholder="Реферальная ссылка" type="url" required value={form.referralLink} onChange={(e) => setForm({ ...form, referralLink: e.target.value })} />
            <input className="input-field" placeholder="Промокод" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} />
            <input className="input-field" placeholder="Теги (через запятую)" value={form.tags.join(", ")} onChange={(e) => setForm({ ...form, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} />
          </div>
          <textarea className="input-field" placeholder="Описание" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn-primary">Создать</button>
        </form>
      )}

      {/* Companies list */}
      <div className="space-y-3">
        {companies.map((company) => (
          <div key={company.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold">{company.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${company.isActive ? "bg-green-500/10 text-green-400" : "bg-slate-700 text-slate-500"}`}>
                    {company.isActive ? "Активна" : "Неактивна"}
                  </span>
                </div>
                <div className="text-xs text-slate-500 space-x-3">
                  <span>/{company.slug}</span>
                  <span>Кликов: {company._count.clicks}</span>
                  <span>Порядок: {company.sortOrder}</span>
                </div>
                {company.tags.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {company.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleActive(company.id, company.isActive)} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg">
                  {company.isActive ? "Деактивировать" : "Активировать"}
                </button>
                <button onClick={() => handleDelete(company.id)} className="text-xs bg-red-600/20 hover:bg-red-600/40 text-red-400 px-3 py-1.5 rounded-lg">
                  Удалить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
