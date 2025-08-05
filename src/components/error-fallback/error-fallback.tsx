import type { FC } from "react";
import type { FallbackProps } from "react-error-boundary";

export const ErrorFallback: FC<FallbackProps> = ({
  error,
  resetErrorBoundary,
}) => (
  <div
    className="p-4 bg-red-50 text-red-800 rounded-lg shadow"
    role="alert"
    aria-label="Error occurred"
  >
    <p className="font-bold">Something went wrong</p>
    <p className="text-sm">{error.message}</p>
    <button
      className="mt-2 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
      onClick={() => {
        resetErrorBoundary();
        window.location.reload();
      }}
    >
      Retry
    </button>
  </div>
);
