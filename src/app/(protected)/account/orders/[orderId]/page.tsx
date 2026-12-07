import GstNote from "@/components/order/GstNote";
import { formatINR } from "@/lib/format";
import FrontendLayout from "@/components/layouts/FrontendLayout";
import BreadCrumb from "@/components/ui/BreadCrumb";
import ButtonLink from "@/components/ui/ButtonLink";
import OrderStatusBadge from "@/components/ui/OrderStatusBadge";
import { getOrder } from "@/server-actions/order/getOrder";
import { paymentMethodLabel, paymentStatusClasses } from "@/lib/format";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FaMoneyBillWave } from "react-icons/fa6";
import { FiArrowLeft, FiMapPin, FiPackage } from "react-icons/fi";

interface OrderProps {
  params: Promise<{
    orderId: string;
  }>;
}

export default async function OrderPage({ params }: OrderProps) {
  const { orderId } = await params;
  const order = await getOrder(orderId);

  if (!order) {
    notFound();
  }

  return (
    <FrontendLayout>
      <section className="mx-auto max-w-7xl py-12">
        <BreadCrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Account", href: "/account" },
            { label: "Orders", href: "/account/orders" },
            { label: order.orderNumber },
          ]}
        />

        {/* Header */}
        <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-border bg-white p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <ButtonLink
              href="/account/orders"
              variant="outline"
              className="mb-5"
              leftIcon={<FiArrowLeft />}
            >
              Back to Orders
            </ButtonLink>

            <h2 className="text-3xl font-bold">{order.orderNumber}</h2>

            <p className="mt-2 text-muted-foreground">
              Placed on {order.createdAt.toLocaleDateString()}
            </p>
          </div>
         
            <OrderStatusBadge status={order.status} />
       
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
          {/* Left Side */}
          <div className="space-y-6">
            {/* Ordered Items */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="flex items-center gap-3">
                <FiPackage className="text-primary" />
                <h2 className="text-xl font-semibold">Ordered Items</h2>
              </div>

              <div className="mt-8 space-y-6">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-5 rounded-xl border border-border p-5 sm:flex-row "
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={130}
                      height={160}
                      className="rounded-xl object-cover"
                    />

                    <div className="flex flex-1 justify-between ">
                      <div>
                        <h3 className="text-lg font-semibold">{item.name}</h3>
                        <div className="mt-3 flex flex-wrap gap-2 text-sm">
                          <span className="rounded-full bg-surface px-3 py-1">
                            Size: {item.size}
                          </span>

                          <span className="rounded-full bg-surface px-3 py-1">
                            Color: {item.color}
                          </span>

                          <span className="rounded-full bg-surface px-3 py-1">
                            Qty: {item.quantity}
                          </span>
                        </div>
                      </div>
                      <p className="text-xl font-bold">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
            {/* Summary */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <h2 className="text-xl font-bold">Order Summary</h2>
              <div className="mt-8 space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(order.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</span>
                </div>

                {!order.taxIncluded && (
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{formatINR(order.tax)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-border pt-4 text-xl font-bold">
                  <span>Total</span>
                  <span>{formatINR(order.total)}</span>
                </div>
                {order.taxIncluded && (
                  <GstNote tax={order.tax} state={order.address.state} />
                )}
              </div>
            </div>
            {/* Shipping */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="flex items-center gap-3">
                <FiMapPin className="text-primary" />
                <h2 className="text-xl font-semibold">Shipping Address</h2>
              </div>
              <div className="mt-5 space-y-2 text-muted-foreground">
                <p className="font-medium text-foreground">
                  {order.address.firstName} {order.address.lastName}
                </p>
                <p>{order.address.phone}</p>
                <p>{order.address.street}</p>
                <p>
                  {order.address.city}, {order.address.state}
                  {order.address.postalCode ? ` - ${order.address.postalCode}` : ""}
                </p>
                <p>{order.address.country}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="flex items-center gap-3">
                <FaMoneyBillWave className="text-primary" />
                <h2 className="text-xl font-semibold">Payment</h2>
              </div>
              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Method</p>
                  <p className="font-semibold">
                    {paymentMethodLabel(order.paymentMethod)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Payment Status
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${paymentStatusClasses(order.paymentStatus)}`}
                  >
                    {order.paymentStatus}
                  </span>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
