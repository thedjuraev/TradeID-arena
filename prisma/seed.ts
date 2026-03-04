import { PrismaClient, MarketType, VerifiedStatus, SeasonStatus, ApplicationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Формула рейтинга (дублируем из lib/scoring.ts для seed)
function calcSeasonScore(metrics: {
  roi90d: number;
  maxDrawdown90d: number;
  sharpe90d: number;
  profitFactor90d: number;
}): number {
  const roi = Math.max(-100, Math.min(500, metrics.roi90d));
  const dd = Math.max(0, Math.min(100, metrics.maxDrawdown90d));
  const sharpe = Math.max(-3, Math.min(10, metrics.sharpe90d));
  const pf = Math.max(0, Math.min(10, metrics.profitFactor90d));
  const score = roi * 1.0 - dd * 0.7 + sharpe * 10 + pf * 2;
  return Math.round(score * 100) / 100;
}

async function main() {
  console.log("Seeding database...");

  // ─── Admin User ───────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash("admin123456", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@tradeid.ru" },
    update: {},
    create: {
      email: "admin@tradeid.ru",
      name: "Admin",
      role: "ADMIN",
      passwordHash: adminPasswordHash,
      emailVerified: new Date(),
    },
  });
  console.log("Admin created:", admin.email);

  // ─── Season #1 ────────────────────────────────────────────
  const season = await prisma.season.upsert({
    where: { slug: "season-1" },
    update: {},
    create: {
      name: "Season #1",
      slug: "season-1",
      description:
        "Первый официальный сезон TradeID Arena. Докажи, что твои результаты реальны.",
      rules: `**Правила Season #1:**

1. Участие открыто для трейдеров с верифицированным профилем
2. Период торговли: 90 дней
3. Минимальный депозит: согласно условиям проп-компании
4. Запрещено использование HFT и арбитражных стратегий
5. Результаты проверяются модераторами TradeID

**Формула рейтинга:**
score = (ROI_90d * 1.0) - (MaxDrawdown * 0.7) + (Sharpe * 10) + (ProfitFactor * 2)

**Призы:**
- 1 место: Верификация + Публикация в медиа TradeID + Менторская сессия
- 2-3 место: Верификация + Значок топ-трейдера
- Топ-10: Публичный профиль с бейджем сезона`,
      status: "ACTIVE",
      startDate: new Date("2024-10-01"),
      endDate: new Date("2024-12-31"),
    },
  });
  console.log("Season created:", season.name);

  // ─── Companies ────────────────────────────────────────────
  const companiesData = [
    {
      name: "QuantumTrade Pro",
      slug: "quantumtrade-pro",
      description:
        "Ведущая проп-компания России. Финансирование до 10 млн руб. Торгуй акциями и фьючерсами MOEX с нашим капиталом.",
      websiteUrl: "https://example-prop1.ru",
      referralLink: "https://example-prop1.ru/join?ref=tradeid",
      referralCode: "TRADEID",
      tags: ["prop", "moex", "futures"],
      sortOrder: 1,
    },
    {
      name: "AlphaDesk Capital",
      slug: "alphadesk-capital",
      description:
        "Проп-трейдинг для серьёзных трейдеров. Программа оценки, выплаты без комиссий, поддержка 24/7.",
      websiteUrl: "https://example-prop2.ru",
      referralLink: "https://example-prop2.ru/challenge?ref=tradeid",
      referralCode: "TRADEID_ARENA",
      tags: ["prop", "moex", "stocks"],
      sortOrder: 2,
    },
    {
      name: "NordTrade Academy",
      slug: "nordtrade-academy",
      description:
        "Обучение + финансирование. Пройди обучение, получи капитал. Идеально для начинающих профессионалов.",
      websiteUrl: "https://example-prop3.ru",
      referralLink: "https://example-prop3.ru?utm_source=tradeid",
      referralCode: "TRADEID2024",
      tags: ["prop", "education", "moex"],
      sortOrder: 3,
    },
    {
      name: "CryptoArena Exchange",
      slug: "cryptoarena",
      description:
        "Крипто-биржа с низкими комиссиями. Spot + Futures. API для алго-трейдеров. Верификация результатов через API.",
      websiteUrl: "https://example-crypto.io",
      referralLink: "https://example-crypto.io/register?ref=tradeid",
      referralCode: "TRADEID_CRYPTO",
      tags: ["crypto", "futures", "spot"],
      sortOrder: 4,
    },
    {
      name: "StepFund Russia",
      slug: "stepfund-russia",
      description:
        "Международная проп-компания, теперь в России. Торгуй акциями MOEX и американскими рынками.",
      websiteUrl: "https://example-prop4.ru",
      referralLink: "https://example-prop4.ru/start?partner=tradeid",
      referralCode: "TRADEID_SF",
      tags: ["prop", "moex", "us-stocks"],
      sortOrder: 5,
    },
  ];

  for (const company of companiesData) {
    await prisma.company.upsert({
      where: { slug: company.slug },
      update: {},
      create: company,
    });
  }
  console.log("Companies created:", companiesData.length);

  // ─── Demo Traders ─────────────────────────────────────────
  const tradersData = [
    {
      name: "Александр Петров",
      email: "alex.petrov@demo.ru",
      slug: "alex-petrov",
      displayName: "AlexPetrov_MOEX",
      bio: "10 лет в трейдинге. Специализация: фьючерсы MOEX (Si, Ri). Алгоритмические стратегии + дискреционный трейдинг. Топ-10 трейдер 2023 года по версии TradeID.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@alexpetrov_trade",
      metrics: { roi30d: 18.5, roi90d: 52.3, maxDrawdown90d: 8.2, sharpe90d: 2.1, profitFactor90d: 2.8, winrate90d: 67, riskScore: 25 },
    },
    {
      name: "Мария Соколова",
      email: "maria.sokolova@demo.ru",
      slug: "maria-sokolova",
      displayName: "MariaS_Quant",
      bio: "Квант-трейдер, специализация на акциях MOEX. Стратегии mean reversion и momentum. Диплом МГУ, математик.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@marias_quant",
      metrics: { roi30d: 14.2, roi90d: 41.8, maxDrawdown90d: 6.5, sharpe90d: 1.9, profitFactor90d: 2.4, winrate90d: 71, riskScore: 20 },
    },
    {
      name: "Дмитрий Козлов",
      email: "dmitry.kozlov@demo.ru",
      slug: "dmitry-kozlov",
      displayName: "DKozlov_Futures",
      bio: "Трейдер фьючерсами 7 лет. FORTS — мой дом. Торгую Ri, Si, Gold. Риск-менеджмент прежде всего.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@dkozlov_futures",
      metrics: { roi30d: 22.1, roi90d: 61.4, maxDrawdown90d: 14.3, sharpe90d: 1.7, profitFactor90d: 2.1, winrate90d: 58, riskScore: 40 },
    },
    {
      name: "Артём Новиков",
      email: "artem.novikov@demo.ru",
      slug: "artem-novikov",
      displayName: "Novikov_Scalper",
      bio: "Скальпер. 500+ сделок в день. MOEX, акции 1-го эшелона. Высокая частота, чистая исполнение.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "PENDING" as VerifiedStatus,
      telegram: "@novikov_scalper",
      metrics: { roi30d: 31.2, roi90d: 78.5, maxDrawdown90d: 22.1, sharpe90d: 1.4, profitFactor90d: 1.8, winrate90d: 54, riskScore: 60 },
    },
    {
      name: "Елена Власова",
      email: "elena.vlasova@demo.ru",
      slug: "elena-vlasova",
      displayName: "Elena_SwingMOEX",
      bio: "Свинг-трейдер, горизонт 3-14 дней. Акции MOEX + облигации. Стабильность важнее максимальной доходности.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@elena_swing",
      metrics: { roi30d: 9.8, roi90d: 31.2, maxDrawdown90d: 4.8, sharpe90d: 2.4, profitFactor90d: 3.1, winrate90d: 74, riskScore: 15 },
    },
    {
      name: "Игорь Морозов",
      email: "igor.morozov@demo.ru",
      slug: "igor-morozov",
      displayName: "Igor_CryptoArb",
      bio: "Crypto трейдер с 2018 года. BTC, ETH, SOL. Арбитраж + трендовые стратегии. Bybit, OKX.",
      marketType: "CRYPTO" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@igor_cryptoarb",
      metrics: { roi30d: 28.4, roi90d: 89.2, maxDrawdown90d: 18.7, sharpe90d: 1.6, profitFactor90d: 2.0, winrate90d: 61, riskScore: 55 },
    },
    {
      name: "Павел Смирнов",
      email: "pavel.smirnov@demo.ru",
      slug: "pavel-smirnov",
      displayName: "Pavel_AlgoSMIR",
      bio: "Алго-трейдинг на Python. MOEX + CME. Разрабатываю стратегии с 2019 года. Машинное обучение в трейдинге.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "PENDING" as VerifiedStatus,
      telegram: "@pavel_algo",
      metrics: { roi30d: 16.7, roi90d: 48.3, maxDrawdown90d: 11.2, sharpe90d: 1.8, profitFactor90d: 2.2, winrate90d: 63, riskScore: 35 },
    },
    {
      name: "Ольга Кириллова",
      email: "olga.kirillova@demo.ru",
      slug: "olga-kirillova",
      displayName: "OlgaK_Options",
      bio: "Опционный трейдер. MOEX, продажа волатильности. 8 лет опыта. Строгий риск-менеджмент.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@olgak_options",
      metrics: { roi30d: 8.3, roi90d: 26.7, maxDrawdown90d: 3.9, sharpe90d: 2.8, profitFactor90d: 3.4, winrate90d: 79, riskScore: 12 },
    },
    {
      name: "Сергей Тихонов",
      email: "sergey.tikhonov@demo.ru",
      slug: "sergey-tikhonov",
      displayName: "STikhonov_FORTS",
      bio: "FORTS-трейдер, фьючерсы на товары. Gold, Oil, Газпром. Среднесрочные позиции 1-5 дней.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "UNVERIFIED" as VerifiedStatus,
      telegram: "@stikhonov_forts",
      metrics: { roi30d: 11.4, roi90d: 35.8, maxDrawdown90d: 9.7, sharpe90d: 1.5, profitFactor90d: 1.9, winrate90d: 59, riskScore: 45 },
    },
    {
      name: "Андрей Белов",
      email: "andrey.belov@demo.ru",
      slug: "andrey-belov",
      displayName: "AndreyBelov_Sys",
      bio: "Системный трейдер. Торгую только по алгоритму, без эмоций. MOEX акции, диверсифицированный портфель стратегий.",
      marketType: "MOEX_PROP" as MarketType,
      verifiedStatus: "VERIFIED" as VerifiedStatus,
      telegram: "@andreybelov_sys",
      metrics: { roi30d: 13.1, roi90d: 38.9, maxDrawdown90d: 7.4, sharpe90d: 2.0, profitFactor90d: 2.5, winrate90d: 68, riskScore: 22 },
    },
  ];

  for (const t of tradersData) {
    // Create user
    const passwordHash = await bcrypt.hash("demo123456", 10);
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: {},
      create: {
        email: t.email,
        name: t.name,
        role: "TRADER",
        passwordHash,
        emailVerified: new Date(),
      },
    });

    // Compute season score
    const score = calcSeasonScore(t.metrics);

    // Create trader profile
    const trader = await prisma.trader.upsert({
      where: { slug: t.slug },
      update: {},
      create: {
        userId: user.id,
        slug: t.slug,
        displayName: t.displayName,
        bio: t.bio,
        marketType: t.marketType,
        verifiedStatus: t.verifiedStatus,
        telegramHandle: t.telegram,
        isPublic: true,
      },
    });

    // Create/update metrics
    await prisma.traderMetrics.upsert({
      where: { traderId: trader.id },
      update: { ...t.metrics, seasonScore: score },
      create: {
        traderId: trader.id,
        roi30d: t.metrics.roi30d,
        roi90d: t.metrics.roi90d,
        maxDrawdown90d: t.metrics.maxDrawdown90d,
        sharpe90d: t.metrics.sharpe90d,
        profitFactor90d: t.metrics.profitFactor90d,
        winrate90d: t.metrics.winrate90d,
        riskScore: t.metrics.riskScore,
        seasonScore: score,
      },
    });

    // Add to season
    await prisma.seasonParticipation.upsert({
      where: { seasonId_traderId: { seasonId: season.id, traderId: trader.id } },
      update: {},
      create: {
        seasonId: season.id,
        traderId: trader.id,
        userId: user.id,
      },
    });
  }

  console.log("Traders created:", tradersData.length);

  // ─── Demo Application ─────────────────────────────────────
  const demoUser = await prisma.user.upsert({
    where: { email: "newtrader@demo.ru" },
    update: {},
    create: {
      email: "newtrader@demo.ru",
      name: "Новый Трейдер",
      role: "USER",
      passwordHash: await bcrypt.hash("demo123456", 10),
    },
  });

  await prisma.application.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      name: "Новый Трейдер",
      email: "newtrader@demo.ru",
      telegram: "@newtrader_demo",
      experience: "3-5 лет",
      marketType: "MOEX_PROP",
      resultsUrl: "https://example.com/results",
      comment: "Торгую фьючерсами на FORTS 4 года. Хочу верифицировать результаты.",
      agreedToTerms: true,
      agreedToRules: true,
      status: "PENDING",
    },
  });

  console.log("Demo application created");

  console.log("\nSeed completed successfully!");
  console.log("\nDemo credentials:");
  console.log("  Admin:  admin@tradeid.ru / admin123456");
  console.log("  Trader: alex.petrov@demo.ru / demo123456");
  console.log("  New:    newtrader@demo.ru / demo123456");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
