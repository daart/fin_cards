import type { FC } from "react";

interface FallbackLoaderProps {
  loadingText?: string;
}

export const FallbackLoader: FC<FallbackLoaderProps> = ({
  loadingText = "Loading...",
}) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[640px] min-w-[320px] text-gray-500 space-y-4"
      data-testid="fallback-loader"
    >
      <div className="w-8 h-8 border-4 border-blue-500 border-solid border-t-transparent rounded-full animate-spin h-32 w-32"></div>
      <p>{loadingText}</p>
    </div>
  );
};
