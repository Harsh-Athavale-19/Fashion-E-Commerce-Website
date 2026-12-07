import OrdersView from "@/components/admin/views/OrdersView";
import { getAllOrders } from "@/server-actions/order/getAllOrders";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const orders = await getAllOrders();
  return <OrdersView orders={orders} base="/admin" />;
}
