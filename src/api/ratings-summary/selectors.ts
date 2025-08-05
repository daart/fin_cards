import type { TableItem } from "../../interfaces/Table";
import type { ApiResponse } from "../interfaces";
import type { Rating } from "../../interfaces/AnalystRating";

const MAP_ANALYSTS_TITLE_BY_KEY = {
  SA_Analysts: "SA Analysts",
  Wall_Street: "Wall Street",
  Quant: "Quant",
};

export const getFormattedRatingsSummary = (data: ApiResponse): TableItem[] => {
  if (!data) return [];

  return Object.entries(data).map(([analyst, val]) => {
    const { rating, score } = val as Rating;
    const analystTitle =
      MAP_ANALYSTS_TITLE_BY_KEY[
        analyst as keyof typeof MAP_ANALYSTS_TITLE_BY_KEY
      ];

    return {
      analyst: analystTitle,
      rating,
      score,
    };
  });
};
