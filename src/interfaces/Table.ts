export type TableSize = "small" | "medium" | "large";

export interface ColumnDefinition {
  accessorKey: string;
  header?: string;
  size?: TableSize;
}

export interface TableItem {
  [key: string]: string | number | undefined;
}

export interface LoadingStatus {
  [key: string]: boolean;
}
