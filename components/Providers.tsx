"use client";

import type { ReactNode } from "react";
import { AppProvider } from "@/lib/store";
import { ExchangeProvider } from "./ExchangeModal";
import { ToastProvider } from "./ui/Toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <ToastProvider>
        <ExchangeProvider>{children}</ExchangeProvider>
      </ToastProvider>
    </AppProvider>
  );
}
