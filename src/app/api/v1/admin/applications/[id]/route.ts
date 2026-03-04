import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";
import { sendEmail, emailTemplates } from "@/lib/email";
import bcrypt from "bcryptjs";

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
    const { status, reviewNote } = body;

    if (!status || !["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id: params.id },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Update application
    const updated = await prisma.application.update({
      where: { id: params.id },
      data: {
        status,
        reviewedById: session.user.id,
        reviewNote: reviewNote || null,
        reviewedAt: new Date(),
      },
    });

    // If approved — create trader profile
    if (status === "APPROVED") {
      const slug = application.name
        .toLowerCase()
        .replace(/[^a-zа-яё0-9]/gi, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        || `trader-${Date.now()}`;

      // Ensure user has a password (generate if needed)
      const user = await prisma.user.findUnique({
        where: { id: application.userId },
      });

      if (user && !user.passwordHash) {
        const tempPassword = Math.random().toString(36).slice(-10);
        const hash = await bcrypt.hash(tempPassword, 12);
        await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: hash, role: "TRADER" },
        });
      } else if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: "TRADER" },
        });
      }

      // Create trader profile
      const existingTrader = await prisma.trader.findUnique({
        where: { userId: application.userId },
      });

      if (!existingTrader) {
        const trader = await prisma.trader.create({
          data: {
            userId: application.userId,
            slug,
            displayName: application.name,
            marketType: application.marketType as "MOEX_PROP" | "CRYPTO" | "BROKER",
            verifiedStatus: "PENDING",
            telegramHandle: application.telegram,
          },
        });

        // Create empty metrics
        await prisma.traderMetrics.create({
          data: { traderId: trader.id },
        });
      }

      // Send approval email
      const tmpl = emailTemplates.applicationApproved(application.name);
      await sendEmail({ to: application.email, subject: tmpl.subject, html: tmpl.html });
    } else {
      // Send rejection email
      const tmpl = emailTemplates.applicationRejected(application.name, reviewNote);
      await sendEmail({ to: application.email, subject: tmpl.subject, html: tmpl.html });
    }

    // Log admin action
    await logAdminAction({
      actorId: session.user.id,
      action: `application.${status.toLowerCase()}`,
      targetType: "Application",
      targetId: params.id,
      metadata: { reviewNote },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[Admin Application] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
