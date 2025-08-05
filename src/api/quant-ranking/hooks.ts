import { useQuery } from "@tanstack/react-query";
import { quantRankingKeys } from "./keys";
import { getQuantRanking } from "./requests";
import { getFormattedQuantRankings } from "./selectors";
import type {
  BaseQueryOptions,
  ApiResponse,
  FormattedRankings,
} from "../interfaces";

export const useQuantRanking = ({
  select = getFormattedQuantRankings,
  enabled = true,
}: BaseQueryOptions<ApiResponse, FormattedRankings> = {}) => {
  return useQuery({
    queryKey: quantRankingKeys.all,
    queryFn: getQuantRanking,
    select,
    enabled,
  });
};
