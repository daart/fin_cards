import { useRatings } from "../../api/ratings-summary/hooks";
import { RATINGS_SUMMARY_COLUMNS } from "../card-table/constants";
import type { TableItem } from "../../interfaces/Table";

export const useRatingsSummary = () => {
  const {
    data: ratings,
    isLoading: isRatingsLoading,
    error: ratingsError,
  } = useRatings({
    enabled: true,
  });

  const items: TableItem[] = ratings || [];

  return {
    items,
    isLoading: isRatingsLoading,
    columns: RATINGS_SUMMARY_COLUMNS,
    error: ratingsError,
  };
};
