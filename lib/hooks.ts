"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "./store";

/** Sends visitors to the login page (and back afterwards) when a page needs an account. */
export function useRequireAuth() {
  const { ready, currentUser, loadError } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If the server is unreachable we show the error banner instead of sending people to log in.
    if (ready && !currentUser && !loadError) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [ready, currentUser, loadError, router, pathname]);

  return { ready: ready && !!currentUser, user: currentUser };
}
