import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        company: { select: { name: true } },
      },
    });

    return NextResponse.json({ data: applications });
  } catch (error) {
    console.error("[Admin Applications] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
