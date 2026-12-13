import { auth } from "@/lib/auth";
import { errorResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function getAuthSession() {
  return await auth();
}

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      image: true,
      role: true,
      emailVerified: true,
      createdAt: true,
    },
  });

  return user;
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    return { session: null, error: errorResponse("Unauthorized", 401) };
  }
  return { session, error: null };
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return { session: null, error: errorResponse("Unauthorized", 401) };
  }
  if ((session.user as any).role !== "ADMIN") {
    return { session: null, error: errorResponse("Forbidden", 403) };
  }
  return { session, error: null };
}

export function isAdmin(role: string) {
  return role === "ADMIN";
}
