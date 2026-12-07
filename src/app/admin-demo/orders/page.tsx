import OrdersView from "@/components/admin/views/OrdersView";
import { demoOrders } from "@/lib/demo-data";

export default function DemoOrdersPage() {
  return <OrdersView orders={demoOrders} base="/admin-demo" />;
}
