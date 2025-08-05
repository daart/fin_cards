import type { ColumnDefinition } from "../../interfaces/Table";

export const FACTOR_GRADES_COLUMNS: ColumnDefinition[] = [
  { accessorKey: "factor", header: "" },
  { accessorKey: "now", header: "Now" },
  { accessorKey: "3m", header: "3M" },
  { accessorKey: "6m", header: "6M" },
];

export const RATINGS_SUMMARY_COLUMNS: ColumnDefinition[] = [
  { accessorKey: "analyst" },
  { accessorKey: "rating" },
  { accessorKey: "score" },
];

export const FACTORS: string[] = [
  "Valuation",
  "Growth",
  "Profitability",
  "Momentum",
  "Revisions",
];
