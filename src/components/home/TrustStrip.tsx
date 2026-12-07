import { FiHeadphones, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";

const items = [
  { icon: FiTruck, title: "Free Shipping", text: "Free in Mumbai, ₹500+ nearby" },
  { icon: FiShield, title: "Secure Payments", text: "Card payments via Stripe" },
  { icon: FiRefreshCw, title: "Easy Returns", text: "7-day hassle-free returns" },
  { icon: FiHeadphones, title: "Dedicated Support", text: "We're here to help" },
];

export default function TrustStrip() {
  return (
    <section className="mt-12 bg-surface">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-gold/30 lg:px-8">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 lg:justify-center lg:px-4">
            <Icon aria-hidden size={30} className="shrink-0 text-gold" />
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
