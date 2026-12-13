import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditProductClient from "./EditProductClient";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  // Quick existence check server-side; all data is fetched client-side
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    select: { id: true },
  });

  if (!product) notFound();

  return <EditProductClient productId={params.id} />;
}