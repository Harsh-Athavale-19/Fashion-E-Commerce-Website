import { z } from "zod";
import { phoneField, pinField, stateField } from "@/lib/india";
import { statePinMismatch } from "@/lib/shipping";

// Shared by the edit-profile form (client) and updateProfile (server).
export const editProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Name is too long."),
    phone: phoneField,
    email: z.email(),
    firstname: z.string().trim().min(2, "First Name is required.").max(50),
    lastname: z.string().trim().min(2, "Last Name is required.").max(50),
    state: stateField,
    city: z.string().trim().min(2, "City is required.").max(100),
    street: z.string().trim().min(5, "Street Address is required.").max(200),
    postalCode: pinField,
  })
  .superRefine((value, ctx) => {
    const message = statePinMismatch(value.state, value.postalCode);
    if (message) ctx.addIssue({ code: "custom", path: ["postalCode"], message });
  });

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;
