import { prisma } from "@/lib/prisma";
import { CompanyCard } from "@/components/companies/CompanyCard";
import { Disclaimer } from "@/components/layout/Disclaimer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Партнёры — TradeID Arena",
  description: "Проверенные партнёры и проп-компании TradeID Arena",
};

async function getCompanies() {
  return prisma.company.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export default async function CompaniesPage() {
  const companies = await getCompanies();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2">
          Партнёры <span className="gradient-text">TradeID Arena</span>
        </h1>
        <p className="text-slate-400 text-sm">
          Проп-компании и биржи — наши официальные партнёры. Получи бонусы по промокодам TradeID.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map((company) => (
          <CompanyCard key={company.id} company={company} />
        ))}
      </div>

      {companies.length === 0 && (
        <div className="text-center py-20 text-slate-500">
          <div className="text-4xl mb-4">🤝</div>
          <p>Партнёры скоро появятся</p>
        </div>
      )}

      <Disclaimer className="mt-12" />
    </div>
  );
}
