import type { FC } from "react";
import { CardTableCell } from "./card-table-cell";

import type {
  TableItem,
  ColumnDefinition,
  LoadingStatus,
} from "../../interfaces/Table";

type CardTableRowProps = {
  item: TableItem;
  columns: ColumnDefinition[];
  loadingStatus: LoadingStatus;
};

export const CardTableRow: FC<CardTableRowProps> = ({
  item,
  columns,
  loadingStatus,
}) => {
  return (
    <tr className={`columns-${columns.length}`}>
      {columns.map((col, index) => (
        <CardTableCell
          key={col.accessorKey}
          value={item[col.accessorKey] as string | number}
          isLoading={loadingStatus[col.accessorKey]}
          isLabelColumn={index === 0}
          colsLength={columns.length}
        />
      ))}
    </tr>
  );
};
