import type { FC } from "react";

interface SkeletonProps {
  className?: string;
}

export const Skeleton: FC<SkeletonProps> = ({ className = "h-4 w-full" }) => (
  <div
    data-testid="skeleton-loader"
    className={`${className} rounded-md animate-shimmer bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%]`}
    aria-label="Loading..."
  />
);
