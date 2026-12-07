import { formatINR } from "@/lib/format";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import type { getAllOrders } from "@/server-actions/order/getAllOrders";
import Link from "next/link";
import { FiEye } from "react-icons/fi";

type OrderRow = Awaited<ReturnType<typeof getAllOrders>>[number];

export default function OrdersView({
  orders,
  base,
}: {
  orders: OrderRow[];
  base: string;
}) {
  return (
    <section>
      {/* Header */}
      <div>
        <h2 className="text-3xl font-semibold">Orders</h2>
        <p className="mt-2 text-muted-foreground">
          View and manage customer orders.
        </p>
      </div>

      {/* Table */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-background">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Order
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Payment
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border last:border-0 hover:bg-surface/50"
                >
                  <td className="px-6 py-5">
                    <div className="px-6 py-5">
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-5">{order.customer}</td>
                  <td className="px-6 py-5">{order.totalItems}</td>
                  <td className="px-6 py-5">{formatINR(order.total)}</td>
                  <td className="px-6 py-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${order.paymentStatus === "PAID" ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400" : order.paymentStatus === "PENDING" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400" : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"} `}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-5">
                    {order.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-5">
                    <Link
                      href={`${base}/orders/${order.id}`}
                      aria-label={`View order ${order.orderNumber}`}
                      className="inline-flex rounded-lg p-4 transition hover:bg-surface"
                    >
                      <FiEye />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
