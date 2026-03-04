import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logAdminAction } from "@/lib/adminLog";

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

    const company = await prisma.company.update({
      where: { id: params.id },
      data: body,
    });

    await logAdminAction({
      actorId: session.user.id,
      action: "company.updated",
      targetType: "Company",
      targetId: params.id,
      metadata: body,
    });

    return NextResponse.json({ data: company });
  } catch (error) {
    console.error("[Admin Company Update] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.company.delete({
      where: { id: params.id },
    });

    await logAdminAction({
      actorId: session.user.id,
      action: "company.deleted",
      targetType: "Company",
      targetId: params.id,
    });

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("[Admin Company Delete] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
