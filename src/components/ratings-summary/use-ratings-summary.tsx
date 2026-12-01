import { useRatings } from "../../api/ratings-summary/hooks";
import { RATINGS_SUMMARY_COLUMNS } from "../card-table/constants";

export const useRatingsSummary = () => {
  const { data, error, errorUpdateCount, fetchStatus, isPending, refetch } =
    useRatings({ enabled: true });

  return {
    data,
    error,
    errorUpdateCount,
    fetchStatus,
    isPending,
    refetch,
    columns: RATINGS_SUMMARY_COLUMNS,
  };
};
