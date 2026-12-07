import ProductsView from "@/components/admin/views/ProductsView";
import { demoProducts } from "@/lib/demo-data";

export default function DemoProductsPage() {
  return <ProductsView products={demoProducts} base="/admin-demo" />;
}
