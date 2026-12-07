import LegalPage from "@/components/layouts/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        { heading: "What we collect", body: "We collect the details you give us when you create an account or place an order: your name, email, phone number and delivery address." },
        { heading: "How we use it", body: "We use your details to process and deliver your orders, send order updates and provide customer support." },
        { heading: "Payments", body: "Card payments are handled by Stripe. We never see or store your full card number." },
        { heading: "Sharing", body: "We only share your information with service providers needed to run the store (such as payment and delivery partners). We do not sell your data." },
        { heading: "Your choices", body: "You can edit your account details at any time, and contact us to ask for your data to be corrected or deleted." },
      ]}
    />
  );
}
