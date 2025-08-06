import type { FC } from "react";
import type { ColumnDefinition } from "../../interfaces/Table";

type CardTableHeaderProps = {
  columns: ColumnDefinition[];
};

export const CardTableHeader: FC<CardTableHeaderProps> = ({ columns }) => {
  return (
    <thead>
      <tr>
        {columns?.map((col) => (
          <th
            className="text-xs md:text-sm text-gray-400 font-light"
            key={col.accessorKey}
          >
            {col.header}
          </th>
        ))}
      </tr>
    </thead>
  );
};
