# TradeID Arena — MVP

Верифицированный рейтинг трейдеров. Аналог FaceIT для трейдинга.

## Tech Stack

- **Framework**: Next.js 14 (App Router, SSR + API Routes)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (dark theme)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js (Credentials provider)
- **Email**: Nodemailer (SMTP)

## Getting Started

### 1. Clone & Install

```bash
git clone <repo-url>
cd tradeid-arena
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values:
- `DATABASE_URL` — PostgreSQL connection string
- `NEXTAUTH_SECRET` — random secret (`openssl rand -base64 32`)
- `NEXTAUTH_URL` — app URL (e.g. `http://localhost:3000`)

### 3. Database Setup

```bash
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

| Role  | Email              | Password     |
|-------|--------------------|--------------|
| Admin | admin@tradeid.ru   | admin123456  |
| Trader| alex.petrov@demo.ru| demo123456   |
| User  | newtrader@demo.ru  | demo123456   |

## Project Structure

```
src/
  app/
    page.tsx              # Landing page
    leaderboard/          # Leaderboard
    seasons/              # Seasons
    companies/            # Partners
    traders/[slug]/       # Trader profile
    apply/                # Application form
    (auth)/login/         # Login
    (auth)/register/      # Register
    admin/                # Admin panel
      applications/       # Application review
      traders/            # Trader management
      companies/          # Company management
      reports/            # Analytics reports
    api/
      auth/[...nextauth]/ # NextAuth
      v1/                 # REST API
        auth/register/
        traders/
        leaderboard/
        companies/
        applications/
        seasons/
        admin/            # Admin API
      analytics/event/    # Analytics
  components/
    layout/               # Navbar, Footer, Disclaimer
    traders/              # TraderCard, TraderMetrics, VerifiedBadge
    leaderboard/          # LeaderboardTable
    companies/            # CompanyCard
    admin/                # AdminSidebar
  lib/
    prisma.ts             # Prisma client
    auth.ts               # NextAuth config
    scoring.ts            # Rating formula
    rateLimit.ts          # Rate limiter
    adminLog.ts           # Admin audit log
    email.ts              # Email service
prisma/
  schema.prisma           # Data model (13 models)
  seed.ts                 # Demo data
```

## Scoring Formula

```
Score = ROI_90d × 1.0 − MaxDrawdown × 0.7 + Sharpe × 10 + ProfitFactor × 2
```

## NPM Scripts

| Command           | Description                |
|-------------------|----------------------------|
| `npm run dev`     | Development server         |
| `npm run build`   | Production build           |
| `npm run start`   | Start production server    |
| `npm run lint`    | ESLint check               |
| `npm run db:seed` | Seed database              |
| `npm run db:studio`| Prisma Studio             |
| `npm run db:reset`| Reset & reseed database    |

## License

Private — TradeID Arena
