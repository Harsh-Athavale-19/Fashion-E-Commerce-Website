"use client";

import AuthShell from "@/components/auth/AuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { authClient } from "@/lib/auth-client";
import signInWithGoogle from "@/services/signInWithGoogle";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { FcGoogle } from "react-icons/fc";
import z from "zod";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long."),
  email: z.email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

type SignUpFormvalues = z.infer<typeof signupSchema>;

export default function SignUpPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormvalues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SignUpFormvalues) => {
    const { error } = await authClient.signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    if (error) {
      toast.error(error.message as string);
      return;
    }

    toast.success("Registration Successful");
    router.replace("/account");
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Join us and start shopping your favorite styles."
      footer={
        <>
          Already have an account?{" "}
            <Link href="/signin" className="font-medium text-accent hover:underline">Sign In</Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <Input
                {...register("name")}
                label="Full Name"
                placeholder="John Doe"
                type="text"
                error={errors.name?.message}
              />
              <Input
                {...register("email")}
                label="Email Address"
                placeholder="john@gmail.com"
                type="email"
                error={errors.email?.message}
              />
              <Input
                {...register("password")}
                label="Password"
                placeholder="Create a password"
                type="password"
                error={errors.password?.message}
              />
        
              <Button fullWidth disabled={isSubmitting}>
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </Button>
        
              <Button
                onClick={signInWithGoogle}
                fullWidth
                type="button"
                variant="outline"
                leftIcon={<FcGoogle size={18} />}
              >
                Continue with Google
              </Button>
            </form>
    </AuthShell>
  );
}
