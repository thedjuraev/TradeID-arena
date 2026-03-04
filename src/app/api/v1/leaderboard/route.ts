import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const seasonId = searchParams.get("seasonId");
    const market = searchParams.get("market");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = { isPublic: true };

    if (market && ["MOEX_PROP", "CRYPTO", "BROKER"].includes(market)) {
      where.marketType = market;
    }

    let traders;

    if (seasonId) {
      traders = await prisma.trader.findMany({
        where: {
          ...where,
          seasonParticipations: { some: { seasonId } },
        },
        include: {
          metrics: true,
          user: { select: { name: true } },
        },
        orderBy: { metrics: { seasonScore: "desc" } },
        take: limit,
      });
    } else {
      traders = await prisma.trader.findMany({
        where,
        include: {
          metrics: true,
          user: { select: { name: true } },
        },
        orderBy: { metrics: { seasonScore: "desc" } },
        take: limit,
      });
    }

    return NextResponse.json({
      data: traders.map((t, i) => ({
        rank: i + 1,
        ...t,
      })),
    });
  } catch (error) {
    console.error("[Leaderboard] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
