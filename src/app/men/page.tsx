import CategoryPage from "@/components/shop/CategoryPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Men's Clothing",
  description: "Shirts, T-shirts, jeans, jackets, ethnic wear and more for men.",
};

export const dynamic = "force-dynamic";

export default function MenPage() {
  return <CategoryPage category="MEN" />;
}
