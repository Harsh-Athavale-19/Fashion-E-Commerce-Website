"use server";
import { getCurrentUser } from "../auth/getCurrentUser";
import { prisma } from "@/database/db";
import { COUNTRY, normalizePhone } from "@/lib/india";
import {
  editProfileSchema,
  type EditProfileFormValues,
} from "@/lib/validations/profile";
import { revalidatePath } from "next/cache";

export async function updateProfile(input: EditProfileFormValues) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return {
        success: false,
        message: "Unauthorized",
      };
    }

    // Never trust the browser: validate again on the server.
    const parsed = editProfileSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid details.",
      };
    }
    const data = { ...parsed.data, phone: normalizePhone(parsed.data.phone) };

    await prisma.$transaction(async (tx) => {
      // Update User

      await tx.user.update({
        where: { id: currentUser.id },
        data: {
          name: data.name,
          phone: data.phone,
        },
      });

      //   get user default address
      const defaultAddress = await tx.address.findFirst({
        where: {
          userId: currentUser.id,
          isDefault: true,
        },
      });

      if (defaultAddress) {
        await tx.address.update({
          where: { id: defaultAddress.id },
          data: {
            firstName: data.firstname,
            lastName: data.lastname,
            phone: data.phone,
            street: data.street,
            city: data.city,
            state: data.state,
            country: COUNTRY,
            postalCode: data.postalCode,
          },
        });
      } else {
        // Create a default address if none exist
        await tx.address.create({
          data: {
            firstName: data.firstname,
            lastName: data.lastname,
            phone: data.phone,
            street: data.street,
            city: data.city,
            state: data.state,
            country: COUNTRY,
            postalCode: data.postalCode,
            isDefault: true,
            userId: currentUser.id,
          },
        });
      }
    });

    revalidatePath("/account");
    revalidatePath("/account/edit");

    return {
      success: true,
      message: "Profile updated successfully",
    };
  } catch (error) {
    console.error("Failed to update profile:", error);

    return {
      success: false,
      message: "Failed to update profile",
    };
  }
}
