import type { FC } from "react";

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export const TableSkeleton: FC<TableSkeletonProps> = ({
  columns,
  rows = 3,
}) => {
  return (
    <div className="space-y-3 w-full min-w-[560px]">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex space-x-4">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              style={{
                height: "20px",
                background:
                  "linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%)",
                backgroundSize: "200% 100%",
                flex: 1,
                borderRadius: "6px",
                animation: "shimmer 1.5s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
