export function paymentMethodLabel(method: string) {
  switch (method) {
    case "CASH_ON_DELIVERY":
      return "Cash on Delivery";
    case "STRIPE":
      return "Card (Stripe)";
    default:
      return method;
  }
}

export function paymentStatusClasses(status: string) {
  switch (status) {
    case "PAID":
      return "bg-green-100 text-green-700";
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    default: // FAILED, REFUNDED
      return "bg-red-100 text-red-700";
  }
}

const inr0 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const inr2 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1250 -> "₹1,250", 1250.5 -> "₹1,250.50", 125000 -> "₹1,25,000". */
export function formatINR(amount: number) {
  const rounded = Math.round(amount * 100) / 100; // hides 0.1 + 0.2 float noise
  return (Number.isInteger(rounded) ? inr0 : inr2).format(rounded);
}
