import type { AnalystRating } from "../../interfaces/AnalystRating";
import type { TableItem } from "../../interfaces/Table";

const MAP_ANALYSTS_TITLE_BY_KEY = new Map([
  ["SA_Analysts", "SA Analysts"],
  ["Wall_Street", "Wall Street"],
  ["Quant", "Quant"],
]);

export const getFormattedRatingsSummary = (data: AnalystRating): TableItem[] =>
  Object.entries(data).map(([analyst, { rating, score }]) => ({
    analyst: MAP_ANALYSTS_TITLE_BY_KEY.get(analyst),
    rating,
    score,
  }));
