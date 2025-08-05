import type { FC } from "react";
import { v4 as uuidv4 } from "uuid";

import { CardTableRow } from "./card-table-row";
import { CardTableHeader } from "./card-table-header";

import type {
  TableItem,
  ColumnDefinition,
  LoadingStatus,
} from "../../interfaces/Table";

interface CardTableProps {
  items: TableItem[];
  columns: ColumnDefinition[];
  loadingStatuses: LoadingStatus;
}
export const CardTable: FC<CardTableProps> = ({
  items,
  columns,
  loadingStatuses,
}) => {
  return (
    <table className="table-auto w-full">
      <CardTableHeader columns={columns} />
      <tbody>
        {items.map((item) => (
          <CardTableRow
            key={uuidv4()}
            item={item}
            columns={columns}
            loadingStatus={loadingStatuses}
          />
        ))}
      </tbody>
    </table>
  );
};
