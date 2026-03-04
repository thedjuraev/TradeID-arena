import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const trader = await prisma.trader.findUnique({
      where: { slug: params.slug },
      include: {
        metrics: true,
        user: { select: { name: true, createdAt: true } },
        seasonParticipations: {
          include: { season: { select: { name: true, status: true } } },
        },
        metricLogs: {
          orderBy: { recordedAt: "desc" },
          take: 30,
        },
      },
    });

    if (!trader || !trader.isPublic) {
      return NextResponse.json({ error: "Trader not found" }, { status: 404 });
    }

    return NextResponse.json({ data: trader });
  } catch (error) {
    console.error("[Trader] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
