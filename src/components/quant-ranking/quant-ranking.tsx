import type { FC } from "react";
import { useQuantRankingState } from "./use-quant-ranking-state";
import { QuantRankingListItem } from "./quant-ranking-list-item";
import { CardHeader } from "../card-header";
import { TableSkeleton } from "../loaders";
import { ErrorMessage } from "../error-message";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";

export const QuantRanking: FC = () => {
  const { quantRanking, isQuantRankingLoading, quantRankingError } =
    useQuantRankingState();

  if (quantRankingError) {
    return <ErrorMessage message={quantRankingError.message} />;
  }

  return (
    <div className="px-4 py-6">
      <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.quantRanking} />
      {isQuantRankingLoading ? (
        <TableSkeleton columns={2} rows={5} aspectRatio="3/4" />
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {Object.entries(quantRanking as Record<string, string>).map(
              ([key, value]) => (
                <QuantRankingListItem
                  key={key}
                  quantTitle={key}
                  value={value as string}
                />
              )
            )}
          </ul>
          <div className="mt-4 text-sm text-blue-600 dark:text-sky-400">
            <a href="#" className="hover:underline">
              Quant Ratings Beat The Market »
            </a>
          </div>
        </>
      )}
    </div>
  );
};
