import { useQuantRanking } from "../../api/quant-ranking/hooks";

export const useQuantRankingState = () => {
  const {
    data: quantRanking = {},
    isLoading: isQuantRankingLoading,
    error: quantRankingError,
  } = useQuantRanking();

  return {
    quantRanking,
    isQuantRankingLoading,
    quantRankingError,
  };
};
