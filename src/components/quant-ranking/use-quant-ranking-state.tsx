import { useQuantRanking } from "../../api/quant-ranking/hooks";

export const useQuantRankingState = () => {
  const { data: quantRanking = {}, isLoading: isQuantRankingLoading } =
    useQuantRanking();

  return {
    quantRanking,
    isQuantRankingLoading,
  };
};
