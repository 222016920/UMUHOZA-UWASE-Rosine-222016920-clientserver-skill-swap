"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "./store";

/** Sends visitors to the login page (and back afterwards) when a page needs an account. */
export function useRequireAuth() {
  const { ready, currentUser } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !currentUser) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [ready, currentUser, router, pathname]);

  return { ready: ready && !!currentUser, user: currentUser };
}
