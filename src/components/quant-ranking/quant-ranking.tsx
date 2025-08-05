import type { FC } from "react";
import { useQuantRankingState } from "./use-quant-ranking-state";
import { QuantRankingListItem } from "./quant-ranking-list-item";
import { CardHeader } from "../card-header";
import { TableSkeleton } from "../loaders";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";

export const QuantRanking: FC = () => {
  const { quantRanking, isQuantRankingLoading } = useQuantRankingState();

  return (
    <div className="bg-white shadow-sm p-4">
      <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.quantRanking} />
      {isQuantRankingLoading ? (
        <TableSkeleton columns={2} rows={5} />
      ) : (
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
      )}
    </div>
  );
};
