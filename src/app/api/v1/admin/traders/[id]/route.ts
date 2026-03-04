import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";
import { calculateSeasonScore } from "@/lib/scoring";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { verifiedStatus, metrics } = body;

    const trader = await prisma.trader.findUnique({
      where: { id: params.id },
      include: { metrics: true },
    });

    if (!trader) {
      return NextResponse.json({ error: "Trader not found" }, { status: 404 });
    }

    // Update verification status
    if (verifiedStatus) {
      await prisma.trader.update({
        where: { id: params.id },
        data: { verifiedStatus },
      });

      await logAdminAction({
        actorId: session.user.id,
        action: `trader.verification.${verifiedStatus.toLowerCase()}`,
        targetType: "Trader",
        targetId: params.id,
      });
    }

    // Update metrics
    if (metrics) {
      const seasonScore = calculateSeasonScore({
        roi90d: metrics.roi90d,
        maxDrawdown90d: metrics.maxDrawdown90d,
        sharpe90d: metrics.sharpe90d,
        profitFactor90d: metrics.profitFactor90d,
      });

      await prisma.traderMetrics.upsert({
        where: { traderId: params.id },
        update: {
          ...metrics,
          seasonScore,
          updatedAt: new Date(),
        },
        create: {
          traderId: params.id,
          ...metrics,
          seasonScore,
        },
      });

      // Add metric log entry
      await prisma.metricLog.create({
        data: {
          traderId: params.id,
          roi: metrics.roi90d,
          drawdown: metrics.maxDrawdown90d,
          score: seasonScore,
        },
      });

      await logAdminAction({
        actorId: session.user.id,
        action: "trader.metrics.updated",
        targetType: "Trader",
        targetId: params.id,
        metadata: { ...metrics, seasonScore },
      });
    }

    const updated = await prisma.trader.findUnique({
      where: { id: params.id },
      include: { metrics: true },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[Admin Trader] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
