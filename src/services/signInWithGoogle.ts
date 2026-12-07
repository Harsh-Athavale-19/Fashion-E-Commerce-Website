import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

const signInWithGoogle = async () => {
  try {
    await authClient.signIn.social({
      provider: "google",
    });
  } catch (error) {
    console.error(error)
    toast.error("Google sign-in failed");
  }
};

export default signInWithGoogle;
