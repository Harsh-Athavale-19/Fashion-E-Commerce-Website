"use client";

import { useAdminMode } from "@/components/admin/AdminMode";
import { OrderStatus } from "@/generated/prisma/enums";
import { ALLOWED_TRANSITIONS } from "@/lib/order-status";
import { updateOrderStatus } from "@/server-actions/order/updateOrderStatus";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import Button from "../ui/Button";

interface OrderStatusCardProps {
  orderId: number;
  status: OrderStatus;
}

export default function OrderStatusCard({
  orderId,
  status,
}: OrderStatusCardProps) {
  const router = useRouter();
  const { demo } = useAdminMode();
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(status);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(status);
  const [isPending, startTransition] = useTransition();

  // Only the current status plus the moves the server will accept.
  const nextOptions = ALLOWED_TRANSITIONS[currentStatus];
  const options = [currentStatus, ...nextOptions];
  const isFinal = nextOptions.length === 0;

  const handleUpdate = () => {
    if (demo) {
      // Demo: show the change on screen only, nothing is saved.
      setCurrentStatus(selectedStatus);
      toast.success("Demo: status changed on this screen only, nothing is saved.");
      return;
    }

    startTransition(async () => {
      const result = await updateOrderStatus({ orderId, status: selectedStatus });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setCurrentStatus(selectedStatus);
      router.refresh();
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-6">
      <h2 className="text-lg font-semibold">Customer Order Status</h2>

      {isFinal ? (
        <p className="mt-6 text-sm text-muted-foreground">
          This order is <span className="font-semibold">{currentStatus}</span>{" "}
          and can no longer be changed.
        </p>
      ) : (
        <>
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
              className="h-12 w-full rounded-lg border border-border bg-background px-4 outline-none focus:border-primary"
            >
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <Button
            onClick={handleUpdate}
            disabled={isPending || selectedStatus === currentStatus}
            className="mt-6 w-full"
          >
            {isPending ? "Updating..." : "Update Order"}
          </Button>
        </>
      )}
    </div>
  );
}
