import LegalPage from "@/components/layouts/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cookies" };

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookies"
      sections={[
        { heading: "Essential cookies", body: "We use cookies to keep you signed in and to remember your cart while you shop. The store cannot work without them." },
        { heading: "Local storage", body: "Your cart is also saved in your browser so it is still there when you come back." },
        { heading: "Managing cookies", body: "You can clear or block cookies in your browser settings, but you may then need to sign in again and your cart may be lost." },
      ]}
    />
  );
}
