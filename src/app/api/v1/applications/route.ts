import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { sendEmail, emailTemplates } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const rl = rateLimit(`apply:${ip}`, { windowMs: 3600_000, max: 3 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Слишком много заявок. Попробуйте позже." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { name, email, telegram, experience, marketType, resultsUrl, comment, companyId, agreedToTerms, agreedToRules } = body;

    // Validation
    if (!name || !email || !telegram || !experience || !marketType) {
      return NextResponse.json({ error: "Заполните все обязательные поля" }, { status: 400 });
    }

    if (!agreedToTerms || !agreedToRules) {
      return NextResponse.json({ error: "Необходимо принять правила" }, { status: 400 });
    }

    // Check for existing application with same email
    const existing = await prisma.application.findFirst({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Заявка с этим email уже существует" },
        { status: 409 }
      );
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          role: "USER",
        },
      });
    }

    // Create application
    const application = await prisma.application.create({
      data: {
        userId: user.id,
        name,
        email: email.toLowerCase(),
        telegram,
        experience,
        marketType,
        resultsUrl: resultsUrl || null,
        comment: comment || null,
        companyId: companyId || null,
      },
    });

    // Send confirmation email
    const tmpl = emailTemplates.applicationReceived(name);
    await sendEmail({ to: email, subject: tmpl.subject, html: tmpl.html });

    return NextResponse.json(
      { data: { id: application.id }, message: "Заявка успешно отправлена" },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Application] Error:", error);
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 });
  }
}
