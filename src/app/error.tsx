"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <AlertTriangle className="h-16 w-16 text-red-400 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Something went wrong
      </h2>
      <p className="text-gray-500 max-w-sm mb-6">
        An unexpected error occurred. Our team has been notified.
      </p>
      <button
        onClick={reset}
        className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex"
      >
        Try Again
      </button>
    </div>
  );
}
