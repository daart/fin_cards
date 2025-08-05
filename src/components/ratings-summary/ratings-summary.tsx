import { useRatingsSummary } from "./use-ratings-summary";
import { CardHeader } from "../card-header";
import { CardTable } from "../card-table";
import { TableSkeleton } from "../loaders";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";
import { PremiumOverlay } from "../premium-overlay";

interface RatingsSummaryProps {
  isPremium: boolean;
}

export const RatingsSummary = ({ isPremium }: RatingsSummaryProps) => {
  const { items, columns, isLoading } = useRatingsSummary();

  return (
    <PremiumOverlay isPremium={isPremium}>
      <div className="bg-white shadow-sm p-4">
        <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.ratingsSummary} />
        {isLoading ? (
          <TableSkeleton columns={columns.length} rows={3} />
        ) : (
          <CardTable
            columns={columns}
            items={items}
            loadingStatuses={{}}
            tableKey="ratings-summary"
          />
        )}
      </div>
    </PremiumOverlay>
  );
};
