"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

export default function CalculatorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-6 text-center">
      <div className="h-14 w-14 rounded-full bg-brand-red/10 flex items-center justify-center">
        <AlertCircle className="text-brand-red" size={28} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Failed to load calculator</h2>
        <p className="text-sm text-gray-400 max-w-sm">{error.message || "Could not load the calculator."}</p>
      </div>
      <button
        onClick={reset}
        className="rounded-pill border border-emerald-500/50 bg-emerald-500/10 px-6 py-2.5 text-sm font-medium text-emerald-500 hover:bg-emerald-500/20 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
