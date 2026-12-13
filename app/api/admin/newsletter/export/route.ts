import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: { isActive: true },
    orderBy: { subscribedAt: "desc" },
    select: { email: true, name: true, subscribedAt: true },
  });

  const rows = [
    ["Email", "Name", "Subscribed At"],
    ...subscribers.map((s) => [
      s.email,
      s.name || "",
      new Date(s.subscribedAt).toLocaleDateString("en-PK"),
    ]),
  ];

  const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="newsletter-subscribers-${Date.now()}.csv"`,
    },
  });
}
