"use client";

import { DEMO_MESSAGE, useAdminMode } from "@/components/admin/AdminMode";
import { variantKey } from "@/lib/variants";
import { updateVariantStock } from "@/server-actions/product/updateVariantStock";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import toast from "react-hot-toast";
import Button from "../ui/Button";
import VariantStockEditor from "./VariantStockEditor";

interface StockEditFormProps {
  productId: string;
  sizes: string[];
  colors: { name: string; value: string }[];
  variants: { id: string; size: string; color: string; stock: number }[];
}

export default function StockEditForm({
  productId,
  sizes,
  colors,
  variants,
}: StockEditFormProps) {
  const router = useRouter();
  const { demo } = useAdminMode();
  const [isPending, startTransition] = useTransition();

  const initial = useMemo(
    () => Object.fromEntries(variants.map((v) => [variantKey(v.size, v.color), v.stock])),
    [variants],
  );
  const existingKeys = useMemo(() => new Set(Object.keys(initial)), [initial]);
  const [values, setValues] = useState<Record<string, number>>(initial);

  const handleSave = () => {
    const changes = variants
      .filter((v) => values[variantKey(v.size, v.color)] !== v.stock)
      .map((v) => ({
        variantId: v.id,
        previousStock: v.stock,
        stock: values[variantKey(v.size, v.color)],
      }));

    if (changes.length === 0) {
      toast("Nothing changed.");
      return;
    }

    if (demo) {
      toast(DEMO_MESSAGE);
      return;
    }

    startTransition(async () => {
      const result = await updateVariantStock({ productId, changes });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push("/admin/products");
      router.refresh();
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-background p-6">
      <VariantStockEditor
        sizes={sizes}
        colors={colors}
        values={values}
        existingKeys={existingKeys}
        onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
      />
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save Stock"}
        </Button>
      </div>
    </div>
  );
}
