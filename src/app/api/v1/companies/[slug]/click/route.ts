import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const rl = rateLimit(`click:${ip}:${params.slug}`, { windowMs: 60_000, max: 5 });
    if (!rl.success) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const company = await prisma.company.findUnique({
      where: { slug: params.slug },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));

    await prisma.companyClick.create({
      data: {
        companyId: company.id,
        ip: ip.split(",")[0].trim(),
        userAgent: req.headers.get("user-agent") || "",
        referer: req.headers.get("referer") || "",
        utmSource: (body as Record<string, string>).utmSource || null,
        utmMedium: (body as Record<string, string>).utmMedium || null,
        utmCampaign: (body as Record<string, string>).utmCampaign || null,
      },
    });

    return NextResponse.json({ data: { referralLink: company.referralLink } });
  } catch (error) {
    console.error("[CompanyClick] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
