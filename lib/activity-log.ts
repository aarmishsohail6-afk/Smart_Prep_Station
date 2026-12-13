import { prisma } from "@/lib/prisma";

export async function logAdminAction({
  adminId,
  action,
  entity,
  entityId,
  before,
  after,
}: {
  adminId: string;
  action: string;
  entity: string;
  entityId?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
}) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId,
        before: before ?? undefined,
        after: after ?? undefined,
      },
    });
    console.log("Activity logged successfully");
  } catch (err) {
    console.error("Activity log failed:", err);
  }
}
