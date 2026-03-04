import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

interface AdminLogInput {
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
}

export async function logAdminAction(input: AdminLogInput): Promise<void> {
  try {
    await prisma.adminLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        metadata: (input.metadata || {}) as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    // Логирование не должно ломать основную операцию
    console.error("[AdminLog] Failed to log action:", err);
  }
}
