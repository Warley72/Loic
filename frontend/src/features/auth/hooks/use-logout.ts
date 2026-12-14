"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/features/auth/services/auth.service";

// Ends the session on the API and goes to the login screen. If the API
// cannot be reached the user still leaves the app screens, but the session
// stays alive there until it expires.
export function useLogout() {
  const router = useRouter();

  return async () => {
    try {
      await logout();
    } catch {
      // Nothing to show: the screen is left either way.
    }

    router.replace("/login");
  };
}
