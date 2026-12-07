import CategoryPage from "@/components/shop/CategoryPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Women's Clothing",
  description: "Dresses, tops, co-ord sets, ethnic wear and more for women.",
};

export const dynamic = "force-dynamic";

export default function WomenPage() {
  return <CategoryPage category="WOMEN" />;
}
