import { formatINR } from "./format";
import { STORE_STATE } from "./india";

// GST on readymade garments and footwear (rates in force since 22 Sep 2025):
//   5%  when the sale value PER PIECE is Rs 2,500 or less, measured WITHOUT tax
//   18% above that
// Check these with your CA before relying on them: rates change, and other
// products (bags, belts, jewellery...) can have different rates.
//
// Customers see GST-INCLUDED prices (like an MRP), so the rate is worked out
// from the price a product is listed at. All money below is in paise.

export const GST_LOW_RATE = 5;
export const GST_HIGH_RATE = 18;
export const GST_THRESHOLD_EX_TAX_PAISE = 250000; // Rs 2,500, before tax

// Highest price that is still the 5% slab (price / 1.05 <= Rs 2,500).
export const MAX_PRICE_AT_LOW_RATE_PAISE = Math.floor(
  (GST_THRESHOLD_EX_TAX_PAISE * (100 + GST_LOW_RATE)) / 100,
); // 262500 = Rs 2,625

// Lowest price that is surely the 18% slab (price / 1.18 > Rs 2,500).
// Prices in between cannot be GST-inclusive prices of either slab.
const MAX_PRICE_IN_GAP_PAISE = Math.floor(
  (GST_THRESHOLD_EX_TAX_PAISE * (100 + GST_HIGH_RATE)) / 100,
); // 295000 = Rs 2,950

export type GstRate = typeof GST_LOW_RATE | typeof GST_HIGH_RATE;

export function gstRateForUnitPrice(unitPaise: number): GstRate {
  return unitPaise <= MAX_PRICE_AT_LOW_RATE_PAISE ? GST_LOW_RATE : GST_HIGH_RATE;
}

/** GST contained in a GST-inclusive amount. */
export function gstIncludedIn(grossPaise: number, rate: number) {
  return Math.round((grossPaise * rate) / (100 + rate));
}

/** Error message if this GST-inclusive price can't exist, otherwise null. */
export function priceGapError(unitPaise: number): string | null {
  if (unitPaise > MAX_PRICE_AT_LOW_RATE_PAISE && unitPaise <= MAX_PRICE_IN_GAP_PAISE) {
    return `With GST included, prices from ${formatINR(MAX_PRICE_AT_LOW_RATE_PAISE / 100)} to ${formatINR(MAX_PRICE_IN_GAP_PAISE / 100)} aren't possible. Use ${formatINR(MAX_PRICE_AT_LOW_RATE_PAISE / 100)} or less, or more than ${formatINR(MAX_PRICE_IN_GAP_PAISE / 100)}.`;
  }
  return null;
}

/** Live hint under the admin price field. */
export function priceGstHint(rupees: number): { text: string; isError: boolean } | null {
  if (!Number.isFinite(rupees) || rupees <= 0) return null;
  const paise = Math.round(rupees * 100);
  const error = priceGapError(paise);
  if (error) return { text: error, isError: true };
  const rate = gstRateForUnitPrice(paise);
  return {
    text: `GST ${rate}% (${formatINR(gstIncludedIn(paise, rate) / 100)} is included in this price)`,
    isError: false,
  };
}

/**
 * Place of supply = delivery state. Inside Maharashtra the GST is split into
 * CGST + SGST; for any other state it is all IGST.
 */
export function splitGst(taxPaise: number, deliveryState: string) {
  if (deliveryState === STORE_STATE) {
    const cgst = Math.floor(taxPaise / 2);
    return { cgst, sgst: taxPaise - cgst, igst: 0 };
  }
  return { cgst: 0, sgst: 0, igst: taxPaise };
}
