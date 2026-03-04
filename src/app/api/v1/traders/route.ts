import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const market = searchParams.get("market");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = { isPublic: true };

    if (market && ["MOEX_PROP", "CRYPTO", "BROKER"].includes(market)) {
      where.marketType = market;
    }

    if (search) {
      where.displayName = { contains: search, mode: "insensitive" };
    }

    const [traders, total] = await Promise.all([
      prisma.trader.findMany({
        where,
        include: {
          metrics: true,
          user: { select: { name: true } },
        },
        orderBy: { metrics: { seasonScore: "desc" } },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.trader.count({ where }),
    ]);

    return NextResponse.json({
      data: traders,
      total,
      page,
      pageSize,
    });
  } catch (error) {
    console.error("[Traders] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
