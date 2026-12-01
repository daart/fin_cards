import { useQuery } from "@tanstack/react-query";
import { quantRankingKeys } from "./keys";
import { getQuantRanking, type QuantRankingResponse } from "./requests";
import { getFormattedQuantRankings } from "./selectors";
import type { BaseQueryOptions, FormattedRankings } from "../interfaces";

export const useQuantRanking = ({
  select = getFormattedQuantRankings,
  enabled = true,
}: BaseQueryOptions<QuantRankingResponse, FormattedRankings> = {}) => {
  return useQuery({
    queryKey: quantRankingKeys.all,
    queryFn: ({ signal }) => getQuantRanking(signal),
    select,
    enabled,
  });
};
