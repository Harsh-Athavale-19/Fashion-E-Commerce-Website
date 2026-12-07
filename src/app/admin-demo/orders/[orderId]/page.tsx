import OrderDetailView from "@/components/admin/views/OrderDetailView";
import { getDemoOrder } from "@/lib/demo-data";
import { notFound } from "next/navigation";

export default async function DemoOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = getDemoOrder(Number(orderId));
  if (!order) notFound();

  return <OrderDetailView order={order} />;
}
