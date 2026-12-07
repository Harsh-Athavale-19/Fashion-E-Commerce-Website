import { z } from "zod";

// India-only store: shared by the checkout form, the profile form and the
// server. No server-only imports, so it is safe to use in client components.

export const COUNTRY = "India";

/** The store is in Bandra, Mumbai. Shipping zones are measured from here. */
export const STORE_STATE = "Maharashtra";

/** 28 states + 8 union territories. */
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/** 6 digits, cannot start with 0. */
export const PIN_REGEX = /^[1-9][0-9]{5}$/;

/** "+91 98200-12345", "098200 12345", "9820012345"  ->  "9820012345" */
export function normalizePhone(raw: string) {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

/** Indian mobile numbers are 10 digits and start with 6, 7, 8 or 9. */
export const isValidIndianPhone = (raw: string) =>
  /^[6-9][0-9]{9}$/.test(normalizePhone(raw));

// Reusable zod fields (client forms and server actions use the same rules).
export const phoneField = z
  .string()
  .trim()
  .refine(isValidIndianPhone, "Enter a valid 10-digit mobile number.");

export const pinField = z
  .string()
  .trim()
  .regex(PIN_REGEX, "Enter a valid 6-digit PIN code.");

export const stateField = z
  .string()
  .trim()
  .refine(
    (value) => (INDIAN_STATES as readonly string[]).includes(value),
    "Select a state.",
  );
