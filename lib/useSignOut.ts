"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLogoutMutation } from "@/store/services/authApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export function useSignOut() {
  const router = useRouter();
  const [logout, { isLoading }] = useLogoutMutation();

  async function signOut() {
    try {
      await logout().unwrap();
      toast.success("Signed out");
      router.replace("/");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not sign you out. Try again."));
    }
  }

  return { signOut, signingOut: isLoading };
}
