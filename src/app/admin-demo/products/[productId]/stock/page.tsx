import StockEditForm from "@/components/admin/StockEditForm";
import { getDemoProductStock } from "@/lib/demo-data";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function DemoProductStockPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = getDemoProductStock(productId);

  if (!product) notFound();

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href="/admin-demo/products" className="text-sm text-muted-foreground hover:underline">
          ← Back to products
        </Link>
        <h2 className="mt-3 text-3xl font-semibold">Stock: {product.name}</h2>
        <p className="mt-2 text-muted-foreground">
          Set how many are available for each size and color.
        </p>
      </div>

      <StockEditForm
        productId={product.id}
        sizes={product.sizes.map((s) => s.size)}
        colors={product.colors}
        variants={product.variants}
      />
    </section>
  );
}
