import { PIN_REGEX, STORE_STATE } from "./india";

// Shipping zones, measured from the store in Bandra, Mumbai.
// Pure functions only (no database / server imports): the checkout page uses
// them for the live preview and the server uses them for the real amount.
//
//   Zone 1  Mumbai city                    always free
//   Zone 2  Near Mumbai (MMR)              small charge, FREE from Rs 500
//   Zone 3  Rest of Maharashtra (Pune...)  higher charge, never free
//   Zone 4  Rest of India                  highest charge, never free
//
// All money below is in paise (Rs 1 = 100 paise).

export type ShippingZone = 1 | 2 | 3 | 4;

interface ZoneRule {
  name: string;
  chargePaise: number;
  /** Order subtotal at or above this ships free. null = never free. */
  freeFromPaise: number | null;
}

// CHANGE THE PRICES HERE. 4000 paise = Rs 40.
export const SHIPPING_ZONES: Record<ShippingZone, ZoneRule> = {
  1: { name: "Mumbai", chargePaise: 0, freeFromPaise: null },
  2: { name: "Near Mumbai", chargePaise: 4000, freeFromPaise: 50000 },
  3: { name: "Rest of Maharashtra", chargePaise: 8000, freeFromPaise: null },
  4: { name: "Rest of India", chargePaise: 12000, freeFromPaise: null },
};

type PinRange = readonly [from: number, to: number];

// Mumbai city + suburbs (Bandra is 400050).
const MUMBAI_PINS: PinRange[] = [[400001, 400104]];

// Mumbai Metropolitan Region, just outside Mumbai city.
// IMPORTANT: these ranges are a best-effort list. Check them against the India
// Post PIN directory and add or remove ranges for your delivery area.
const NEAR_MUMBAI_PINS: PinRange[] = [
  [400601, 400615], // Thane, Kalwa, Mumbra, CBD Belapur
  [400701, 400710], // Navi Mumbai: Vashi, Nerul, Airoli, Koparkhairane, Uran
  [401101, 401107], // Mira Road, Bhayandar
  [401201, 401210], // Vasai, Nallasopara
  [401301, 401305], // Virar
  [410206, 410210], // Panvel, Kamothe, Taloja, Kharghar
  [410218, 410218], // Kalamboli
  [421001, 421005], // Ulhasnagar
  [421201, 421204], // Dombivli
  [421301, 421306], // Kalyan, Bhiwandi
  [421501, 421503], // Ambernath, Badlapur
];

const inRanges = (pin: number, ranges: PinRange[]) =>
  ranges.some(([from, to]) => pin >= from && pin <= to);

/** Maharashtra PINs are 400001-445999. Goa (403xxx) sits inside that range. */
export function isMaharashtraPin(pin: number) {
  return pin >= 400001 && pin <= 445999 && !(pin >= 403000 && pin <= 403999);
}

export function getShippingZone(pin: string): ShippingZone | null {
  const clean = pin.trim();
  if (!PIN_REGEX.test(clean)) return null;
  const n = Number(clean);

  if (inRanges(n, MUMBAI_PINS)) return 1;
  if (inRanges(n, NEAR_MUMBAI_PINS)) return 2;
  if (isMaharashtraPin(n)) return 3;
  return 4;
}

export function calculateShipping(subtotalPaise: number, pin: string) {
  const zone = getShippingZone(pin);
  if (zone === null) return null;

  const rule = SHIPPING_ZONES[zone];
  const isFree =
    rule.chargePaise === 0 ||
    (rule.freeFromPaise !== null && subtotalPaise >= rule.freeFromPaise);

  return {
    zone,
    zoneName: rule.name,
    shippingPaise: isFree ? 0 : rule.chargePaise,
    isFree,
    /** How much more to add for free shipping (null if it can never be free). */
    amountForFreePaise:
      !isFree && rule.freeFromPaise !== null
        ? rule.freeFromPaise - subtotalPaise
        : null,
  };
}

/**
 * Stops someone choosing "Maharashtra" with a Delhi PIN to get cheaper
 * shipping (or the other way round). Returns an error message or null.
 */
export function statePinMismatch(state: string, pin: string): string | null {
  const clean = pin.trim();
  if (!PIN_REGEX.test(clean) || !state) return null; // other validators report this

  const inMaharashtra = isMaharashtraPin(Number(clean));
  if (state === STORE_STATE && !inMaharashtra) {
    return "This PIN code is not in Maharashtra.";
  }
  if (state !== STORE_STATE && inMaharashtra) {
    return "This PIN code is in Maharashtra. Select Maharashtra as the state.";
  }
  return null;
}
