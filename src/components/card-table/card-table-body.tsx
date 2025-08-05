import type { FC } from "react";
import { v4 as uuidv4 } from "uuid";
import { CardTableRow } from "./card-table-row";
import type {
  TableItem,
  ColumnDefinition,
  LoadingStatus,
} from "../../interfaces/Table";

interface CardTableBodyProps {
  items: TableItem[];
  columns: ColumnDefinition[];
  loadingStatuses: LoadingStatus;
}

export const CardTableBody: FC<CardTableBodyProps> = ({
  items,
  columns,
  loadingStatuses,
}) => {
  return (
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
  );
};
