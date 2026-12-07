import LegalPage from "@/components/layouts/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Exchange",
  description: "Our 7-day return and exchange policy.",
};

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Returns & Exchange"
      intro="Not the right fit or not what you expected? We make returns and exchanges simple."
      sections={[
        { heading: "7-day return window", body: "You can return or exchange an item within 7 days of delivery." },
        { heading: "What can be returned", body: "Items must be unused, unwashed and in their original condition with all tags attached." },
        { heading: "How to start a return", body: "Contact us from the Contact page with your order number and the item you want to return or exchange. We will confirm the next steps and arrange the pickup or drop-off." },
        { heading: "Exchanges", body: "Need a different size or color? Tell us and we will exchange it, subject to stock availability." },
        { heading: "Refunds", body: "Once your return is received and checked, we refund the item price. Card payments are refunded to the original payment method; for Cash on Delivery orders we will confirm the refund method with you." },
        { heading: "Damaged or wrong item", body: "If your order arrives damaged or incorrect, contact us as soon as possible and we will make it right." },
      ]}
    />
  );
}
