import type { FC } from "react";
import { Skeleton } from "./skeleton";

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export const TableSkeleton: FC<TableSkeletonProps> = ({
  columns,
  rows = 3,
}) => {
  return (
    <div
      className="space-y-3 w-full min-w-[500px]"
      data-testid="table-skeleton"
    >
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="flex space-x-4"
          data-testid="table-skeleton-row"
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="flex-1"
              data-testid="table-skeleton-cell"
            >
              <Skeleton />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
