"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { ErrorState } from "@/components/States";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      action={
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCw className="h-4 w-4" aria-hidden /> Try again
        </button>
      }
    />
  );
}
