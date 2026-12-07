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

const signinSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

type SignInFormvalues = z.infer<typeof signinSchema>;

export default function SignInPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormvalues>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SignInFormvalues) => {
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
    });

    if (error) {
      toast.error(error.message as string);
      return;
    }

    toast.success("Login Successful");
    router.replace("/account");
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to your account to continue shopping."
      footer={
        <>
          Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-accent hover:underline">Create an account</Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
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
                placeholder="Enter your password"
                type="password"
                error={errors.password?.message}
              />
        
              <Button fullWidth disabled={isSubmitting}>
                {isSubmitting ? "Signing In..." : "Sign In"}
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
