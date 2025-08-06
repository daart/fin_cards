import type { FC } from "react";
import { CardTableHeader } from "./card-table-header";
import { CardTableBody } from "./card-table-body";

import type {
  TableItem,
  ColumnDefinition,
  LoadingStatus,
} from "../../interfaces/Table";

interface CardTableProps {
  items: TableItem[];
  columns: ColumnDefinition[];
  loadingStatuses?: LoadingStatus;
  tableKey: string;
}
export const CardTable: FC<CardTableProps> = ({
  items,
  columns,
  loadingStatuses = {},
  tableKey,
}) => {
  return (
    <table className="table-auto w-full" data-testid={`${tableKey}-table`}>
      <CardTableHeader columns={columns} />
      <CardTableBody
        items={items}
        columns={columns}
        loadingStatuses={loadingStatuses}
      />
    </table>
  );
};
