import ProductsView from "@/components/admin/views/ProductsView";
import { getProducts } from "@/server-actions/product/getProducts";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts();
  return <ProductsView products={products} base="/admin" />;
}
