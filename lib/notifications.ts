import { prisma } from "@/lib/prisma";

export async function createAdminNotification({
  type,
  title,
  message,
  link,
}: {
  type: string;
  title: string;
  message: string;
  link?: string;
}) {
  try {
    // Find all admin users
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });

    // Create a notification for each admin
    await prisma.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        type,
        title,
        message,
        link,
        isRead: false,
      })),
    });
  } catch (err) {
    console.error("Failed to create admin notification:", err);
  }
}

export async function createCustomerNotification({
  userId,
  type,
  title,
  message,
  link,
}: {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
}) {
  try {
    await prisma.notification.create({
      data: { userId, type, title, message, link, isRead: false },
    });
  } catch (err) {
    console.error("Failed to create customer notification:", err);
  }
}
