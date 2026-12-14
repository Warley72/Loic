"use client";

import { useRouter } from "next/navigation";

// No session handling yet: this only leaves the app screens. Ending the
// session comes with the backend auth contract.
export function useLogout() {
  const router = useRouter();

  return () => router.replace("/login");
}
