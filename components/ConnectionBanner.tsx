"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { Button } from "./ui/Button";

/** Shown when the first load from the API failed, e.g. MySQL isn't running. */
export function ConnectionBanner() {
  const { loadError, reload } = useApp();
  const [retrying, setRetrying] = useState(false);
  if (!loadError) return null;

  const retry = async () => {
    setRetrying(true);
    await reload();
    setRetrying(false);
  };

  return (
    <div className="border-b border-amber-200 bg-amber-50" role="alert">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 text-sm sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <AlertTriangle className="size-5 shrink-0 text-amber-600" />
        <p className="flex-1 text-amber-900">{loadError}</p>
        <Button size="sm" variant="outline" onClick={retry} disabled={retrying}>
          <RotateCw className={retrying ? "size-4 animate-spin" : "size-4"} /> Try again
        </Button>
      </div>
    </div>
  );
}
