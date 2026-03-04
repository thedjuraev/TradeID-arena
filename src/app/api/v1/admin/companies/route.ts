import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";

export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { clicks: true } },
      },
    });

    return NextResponse.json({ data: companies });
  } catch (error) {
    console.error("[Admin Companies] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug, description, websiteUrl, referralLink, referralCode, tags, sortOrder } = body;

    if (!name || !slug || !websiteUrl || !referralLink) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const company = await prisma.company.create({
      data: {
        name,
        slug,
        description: description || null,
        websiteUrl,
        referralLink,
        referralCode: referralCode || null,
        tags: tags || [],
        sortOrder: sortOrder || 0,
      },
    });

    await logAdminAction({
      actorId: session.user.id,
      action: "company.created",
      targetType: "Company",
      targetId: company.id,
    });

    return NextResponse.json({ data: company }, { status: 201 });
  } catch (error) {
    console.error("[Admin Company Create] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
