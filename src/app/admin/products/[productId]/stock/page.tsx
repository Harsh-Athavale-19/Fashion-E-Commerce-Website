import StockEditForm from "@/components/admin/StockEditForm";
import { getProductStock } from "@/server-actions/product/getProductStock";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProductStockPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = await getProductStock(productId);

  if (!product) notFound();

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href="/admin/products" className="text-sm text-muted-foreground hover:underline">
          ← Back to products
        </Link>
        <h2 className="mt-3 text-3xl font-semibold">Stock: {product.name}</h2>
        <p className="mt-2 text-muted-foreground">
          Set how many are available for each size and color.
        </p>
      </div>

      {product.variants.length === 0 ? (
        <p className="rounded-2xl border border-border bg-background p-6">
          This product has no size/color variants yet, so it can&apos;t be bought.
          Run the stock conversion SQL, or re-create the product.
        </p>
      ) : (
        <StockEditForm
          productId={product.id}
          sizes={product.sizes.map((s) => s.size)}
          colors={product.colors}
          variants={product.variants}
        />
      )}
    </section>
  );
}
