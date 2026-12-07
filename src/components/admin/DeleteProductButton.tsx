"use client";

import { DEMO_MESSAGE, useAdminMode } from "@/components/admin/AdminMode";
import { deleteProduct } from "@/server-actions/product/deleteProduct";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaTrashAlt } from "react-icons/fa";

interface DeleteProductButtonProps {
  productId: string;
}

export default function DeleteProductButton({
  productId,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const { demo } = useAdminMode();
  const [isDeleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (demo) {
      toast(DEMO_MESSAGE);
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this product ?",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      const result = await deleteProduct(productId);

      if (!result?.success) {
        return toast.error(result?.message as string);
      }

      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong.");
    } finally {
      setDeleting(false);
    }
  };
  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="rounded-lg p-2 text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isDeleting ? "Deleting..." : <FaTrashAlt />}
    </button>
  );
}
