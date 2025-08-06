import type { FC } from "react";
import classNames from "classnames";

import { Skeleton } from "../loaders";

export interface CardTableCellProps {
  value: string | number;
  className?: string;
  isLoading?: boolean;
  isLabelColumn?: boolean;
}

export const CardTableCell: FC<CardTableCellProps> = ({
  value,
  className = "text-center py-1",
  isLoading = false,
  isLabelColumn = false,
}) => {
  return (
    <td
      className={classNames(className, "text-sm md:text-base", {
        "text-left w-1/3 text-blue-600 dark:text-sky-400": isLabelColumn,
        "text-center": !isLabelColumn,
        "opacity-50": isLoading,
      })}
      data-testid={
        isLabelColumn ? "card-table-label-cell" : `card-table-value-cell`
      }
    >
      {isLoading ? <Skeleton /> : value}
    </td>
  );
};
