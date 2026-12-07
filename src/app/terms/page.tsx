import LegalPage from "@/components/layouts/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      sections={[
        { heading: "Using our store", body: "By placing an order you confirm that the details you give us are correct and that you are legally able to enter into a purchase." },
        { heading: "Prices and payment", body: "All prices are in Indian Rupees and include GST. You can pay by card (processed securely by Stripe) or choose Cash on Delivery where it is offered." },
        { heading: "Shipping", body: "Shipping charges depend on your delivery PIN code and are shown at checkout before you pay. Delivery in Mumbai is free." },
        { heading: "Returns and exchanges", body: "You can return or exchange eligible items within 7 days of delivery, provided they are unused and in their original condition. See the Returns section of your order for details." },
        { heading: "Contact", body: "Questions about these terms? Reach us from the Contact page and we will be happy to help." },
      ]}
    />
  );
}
