import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import ClientLayout from "./ClientLayout";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/account");

  return (
    <ClientLayout user={{ name: session.user.name ?? null, email: session.user.email ?? null }}>
      {children}
    </ClientLayout>
  );
}
