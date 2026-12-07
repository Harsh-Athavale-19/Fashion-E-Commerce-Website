"use client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { INDIAN_STATES } from "@/lib/india";
import {
  editProfileSchema,
  type EditProfileFormValues,
} from "@/lib/validations/profile";
import { getProfile } from "@/server-actions/user/getProfile";
import { updateProfile } from "@/server-actions/user/updateProfile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

interface EditProfileFormProps {
  userProfile: Awaited<ReturnType<typeof getProfile>>;
}

export default function EditProfileForm({ userProfile }: EditProfileFormProps) {
  const router = useRouter();
  const address = userProfile?.addresses[0];
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: userProfile?.name ?? "",

      phone: userProfile?.phone ?? "",
      email: userProfile?.email ?? "",
      firstname: address?.firstName ?? "",
      lastname: address?.lastName ?? "",
      state: address?.state ?? "",
      city: address?.city ?? "",
      street: address?.street ?? "",
      postalCode: address?.postalCode ?? "",
    },
  });

  const onSubmit = async (data: EditProfileFormValues) => {
    const result = await updateProfile(data);

    if (!result.success) {
      return toast.error(result.message);
    }

    toast.success(result.message);
    router.refresh();
  };

  return (
    <form className="mt-10 space-y-8" onSubmit={handleSubmit(onSubmit)}>
      {/* Personal Information */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">Personal Information</h2>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Input
            {...register("name")}
            error={errors.name?.message}
            label="Full Name"
            placeholder="John Doe"
          />
          <Input
            {...register("phone")}
            error={errors.phone?.message}
            label="Phone Number"
            placeholder="98200 12345"
          />
          <div className="md:col-span-2">
            <Input
              disabled
              {...register("email")}
              error={errors.email?.message}
              label="Email Address"
              placeholder="Jane@gmail.com"
            />
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="rounded-2xl border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">Shipping Address</h2>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Input
            label="First Name"
            {...register("firstname")}
            error={errors.firstname?.message}
          />
          <Input
            label="Last Name"
            {...register("lastname")}
            error={errors.lastname?.message}
          />
          <Select
            label="State"
            options={INDIAN_STATES}
            placeholder="Select state"
            {...register("state")}
            error={errors.state?.message}
          />
          <Input
            label="City"
            {...register("city")}
            error={errors.city?.message}
          />
          <Input
            label="PIN Code"
            placeholder="400050"
            inputMode="numeric"
            maxLength={6}
            {...register("postalCode")}
            error={errors.postalCode?.message}
          />

          <div className="md:col-span-2">
            <Input
              variant="textarea"
              label="Street Address"
              {...register("street")}
              error={errors.street?.message}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
