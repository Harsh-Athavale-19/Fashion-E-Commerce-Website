"use client";

import { DEMO_MESSAGE, useAdminMode } from "@/components/admin/AdminMode";
import { restoreProduct } from "@/server-actions/product/deleteProduct";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import toast from "react-hot-toast";

export default function RestoreProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const { demo } = useAdminMode();
  const [isPending, startTransition] = useTransition();

  const handleRestore = () => {
    if (demo) {
      toast(DEMO_MESSAGE);
      return;
    }

    startTransition(async () => {
      const result = await restoreProduct(productId);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  };

  return (
    <button
      onClick={handleRestore}
      disabled={isPending}
      className="rounded-lg px-3 py-2 text-sm font-medium text-primary transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "Restoring..." : "Restore"}
    </button>
  );
}
