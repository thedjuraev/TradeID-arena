import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const rl = rateLimit(`analytics:${ip}`, { windowMs: 60_000, max: 30 });
    if (!rl.success) {
      return NextResponse.json({ error: "Rate limit" }, { status: 429 });
    }

    const body = await req.json();
    const { event, page, metadata } = body;

    if (!event) {
      return NextResponse.json({ error: "Event required" }, { status: 400 });
    }

    await prisma.analyticsEvent.create({
      data: {
        event,
        page: page || null,
        ip: ip.split(",")[0].trim(),
        userAgent: req.headers.get("user-agent") || "",
        metadata: metadata || {},
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Analytics] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
