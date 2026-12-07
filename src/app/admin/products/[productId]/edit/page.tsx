import EditProductForm from "@/components/admin/EditProductForm";
import { getProductForEdit } from "@/server-actions/product/getProductForEdit";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = await getProductForEdit(productId);

  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-muted-foreground hover:underline">
        ← Back to products
      </Link>
      <div className="mt-4">
        <EditProductForm product={product} />
      </div>
    </div>
  );
}
