"use client";

interface CompanyCardProps {
  company: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    logoUrl: string | null;
    websiteUrl: string;
    referralLink: string;
    referralCode: string | null;
    tags: string[];
  };
}

export function CompanyCard({ company }: CompanyCardProps) {
  const handleClick = async () => {
    try {
      const res = await fetch(`/api/v1/companies/${company.slug}/click`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.data?.referralLink) {
        window.open(data.data.referralLink, "_blank");
      }
    } catch {
      window.open(company.referralLink, "_blank");
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 card-hover">
      <div className="flex items-start gap-3 mb-3">
        {/* Logo placeholder */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-lg font-black text-white shrink-0">
          {company.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold truncate">{company.name}</h3>
          {company.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {company.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {company.description && (
        <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-3">
          {company.description}
        </p>
      )}

      {company.referralCode && (
        <div className="bg-slate-800 rounded-lg px-3 py-2 mb-3 flex items-center justify-between">
          <span className="text-xs text-slate-500">Промокод:</span>
          <code className="text-sm font-mono font-bold text-blue-400">
            {company.referralCode}
          </code>
        </div>
      )}

      <button
        onClick={handleClick}
        className="btn-primary w-full text-sm py-2.5"
      >
        Перейти →
      </button>
    </div>
  );
}
