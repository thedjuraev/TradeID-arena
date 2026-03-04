import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const seasons = await prisma.season.findMany({
      orderBy: { startDate: "desc" },
      include: {
        _count: { select: { participations: true } },
      },
    });

    return NextResponse.json({ data: seasons });
  } catch (error) {
    console.error("[Seasons] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
