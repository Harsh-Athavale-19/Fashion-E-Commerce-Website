import OrderDetailView from "@/components/admin/views/OrderDetailView";
import { getAdminOrder } from "@/server-actions/order/getAdminOrder";
import { notFound } from "next/navigation";

interface OrderDetailsPageProps {
  params: Promise<{
    orderId: string;
  }>;
}

export default async function OrderPage({ params }: OrderDetailsPageProps) {
  const { orderId } = await params;
  const order = await getAdminOrder(Number(orderId));
  if (!order) {
    notFound();
  }

  return <OrderDetailView order={order} />;
}
