"use client";

import { useState, useEffect } from "react";
import { Disclaimer } from "@/components/layout/Disclaimer";

interface CompanyOption {
  id: string;
  name: string;
  slug: string;
}

export default function ApplyPage() {
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    telegram: "",
    experience: "",
    marketType: "MOEX_PROP",
    resultsUrl: "",
    comment: "",
    companyId: "",
    agreedToTerms: false,
    agreedToRules: false,
  });

  useEffect(() => {
    fetch("/api/v1/companies")
      .then((r) => r.json())
      .then((d) => setCompanies(d.data || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/v1/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Ошибка при отправке заявки");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-black mb-3">Заявка отправлена!</h1>
        <p className="text-slate-400 mb-6">
          Мы рассмотрим твою заявку в течение 24-48 часов и сообщим результат на email.
        </p>
        <a href="/" className="btn-secondary">
          На главную
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2">
          Подать <span className="gradient-text">заявку</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Заполни форму, чтобы стать верифицированным трейдером TradeID Arena.
          Модераторы рассмотрят заявку в течение 24-48 часов.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Имя / Никнейм *
          </label>
          <input
            type="text"
            required
            className="input-field"
            placeholder="Александр Петров"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Email *
          </label>
          <input
            type="email"
            required
            className="input-field"
            placeholder="trader@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        {/* Telegram */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Telegram *
          </label>
          <input
            type="text"
            required
            className="input-field"
            placeholder="@username"
            value={form.telegram}
            onChange={(e) => setForm({ ...form, telegram: e.target.value })}
          />
        </div>

        {/* Experience */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Опыт торговли *
          </label>
          <select
            required
            className="input-field"
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
          >
            <option value="">Выберите...</option>
            <option value="less-1">Менее 1 года</option>
            <option value="1-3">1-3 года</option>
            <option value="3-5">3-5 лет</option>
            <option value="5-10">5-10 лет</option>
            <option value="10+">Более 10 лет</option>
          </select>
        </div>

        {/* Market type */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Тип рынка *
          </label>
          <select
            required
            className="input-field"
            value={form.marketType}
            onChange={(e) => setForm({ ...form, marketType: e.target.value })}
          >
            <option value="MOEX_PROP">MOEX (Проп-трейдинг)</option>
            <option value="CRYPTO">Криптовалюты</option>
            <option value="BROKER">Брокерский счёт</option>
          </select>
        </div>

        {/* Results URL */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Ссылка на результаты
          </label>
          <input
            type="url"
            className="input-field"
            placeholder="https://..."
            value={form.resultsUrl}
            onChange={(e) => setForm({ ...form, resultsUrl: e.target.value })}
          />
          <p className="text-xs text-slate-600 mt-1">
            Ссылка на скриншоты / отчёт / myfxbook / etc.
          </p>
        </div>

        {/* Company */}
        {companies.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Партнёр (если пришли по рекомендации)
            </label>
            <select
              className="input-field"
              value={form.companyId}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })}
            >
              <option value="">Нет / самостоятельно</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Комментарий
          </label>
          <textarea
            className="input-field min-h-[100px]"
            placeholder="Расскажи о своей стратегии, достижениях..."
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
          />
        </div>

        {/* Agreements */}
        <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              className="mt-1 accent-blue-600"
              checked={form.agreedToTerms}
              onChange={(e) =>
                setForm({ ...form, agreedToTerms: e.target.checked })
              }
            />
            <span className="text-sm text-slate-400">
              Я принимаю{" "}
              <a href="/terms" className="text-blue-400 hover:underline">
                пользовательское соглашение
              </a>{" "}
              и{" "}
              <a href="/privacy" className="text-blue-400 hover:underline">
                политику конфиденциальности
              </a>
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              className="mt-1 accent-blue-600"
              checked={form.agreedToRules}
              onChange={(e) =>
                setForm({ ...form, agreedToRules: e.target.checked })
              }
            />
            <span className="text-sm text-slate-400">
              Я согласен с правилами рейтинга и подтверждаю, что мои данные
              достоверны
            </span>
          </label>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl p-4">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full text-lg py-3.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Отправка..." : "Отправить заявку"}
        </button>
      </form>

      <Disclaimer compact className="mt-8" />
    </div>
  );
}
