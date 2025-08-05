import { useQuery } from "@tanstack/react-query";
import { ratingsSummaryKeys } from "./keys";
import { getRatingsSummary } from "./requests";
import { getFormattedRatingsSummary } from "./selectors";
import type { AnalystRating } from "../../interfaces/AnalystRating";
import type { TableItem } from "../../interfaces/Table";
import type { BaseQueryOptions } from "../interfaces";

export const useRatings = ({
  enabled,
  select = getFormattedRatingsSummary,
}: BaseQueryOptions<AnalystRating, TableItem[]>) => {
  return useQuery({
    queryKey: ratingsSummaryKeys.all,
    queryFn: ({ signal }) => getRatingsSummary({ signal }),
    enabled,
    select,
  });
};
