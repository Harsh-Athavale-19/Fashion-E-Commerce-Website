// Single source of truth for totals. Used by cart, checkout, payments and orders.
// All amounts are in PAISE (integers) so there is never float rounding.
//
// Prices already INCLUDE GST, so GST is never added on top:
//   total = subtotal + shipping       (tax = the GST contained in that total)

import { gstIncludedIn, gstRateForUnitPrice, type GstRate } from "./gst";

export const toPaise = (rupees: number) => Math.round(rupees * 100);
export const fromPaise = (paise: number) => paise / 100;

export interface TotalsItem {
  unitPaise: number; // GST-inclusive price of one piece
  quantity: number;
}

export interface TotalsLine {
  gstRate: GstRate;
  /** GST contained in this line (unit price x quantity). */
  taxPaise: number;
}

/**
 * Shipping is worked out separately (lib/shipping.ts) and passed in. It is a
 * GST-inclusive charge too; its GST is shared across the items in proportion
 * to their value, each at its own rate. Ask your CA to confirm this treatment.
 */
export function calculateTotals(items: TotalsItem[], shippingPaise = 0) {
  const gross = items.map((item) => item.unitPaise * item.quantity);
  const subtotalPaise = gross.reduce((sum, value) => sum + value, 0);

  let shippingLeft = shippingPaise;
  let shippingTaxPaise = 0;

  const lines: TotalsLine[] = items.map((item, index) => {
    const gstRate = gstRateForUnitPrice(item.unitPaise);

    const isLast = index === items.length - 1;
    const share = isLast
      ? shippingLeft
      : subtotalPaise > 0
        ? Math.round((shippingPaise * gross[index]) / subtotalPaise)
        : 0;
    shippingLeft -= share;
    shippingTaxPaise += gstIncludedIn(share, gstRate);

    return { gstRate, taxPaise: gstIncludedIn(gross[index], gstRate) };
  });

  const goodsTaxPaise = lines.reduce((sum, line) => sum + line.taxPaise, 0);

  return {
    subtotalPaise,
    shippingPaise,
    /** All GST contained in the total (goods + shipping). */
    taxPaise: goodsTaxPaise + shippingTaxPaise,
    totalPaise: subtotalPaise + shippingPaise,
    lines,
  };
}
