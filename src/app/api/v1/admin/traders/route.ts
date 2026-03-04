import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const traders = await prisma.trader.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        metrics: true,
        user: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json({ data: traders });
  } catch (error) {
    console.error("[Admin Traders] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
