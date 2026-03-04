import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logoUrl: true,
        websiteUrl: true,
        referralLink: true,
        referralCode: true,
        tags: true,
      },
    });

    return NextResponse.json({ data: companies });
  } catch (error) {
    console.error("[Companies] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
