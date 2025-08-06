import { useRatingsSummary } from "./use-ratings-summary";
import { CardHeader } from "../card-header";
import { CardTable } from "../card-table";
import { TableSkeleton } from "../loaders";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";
import { PremiumOverlay } from "../premium-overlay";
import { ErrorMessage } from "../error-message";

interface RatingsSummaryProps {
  isPremium: boolean;
}

export const RatingsSummary = ({ isPremium }: RatingsSummaryProps) => {
  const { items, columns, isLoading, error } = useRatingsSummary();

  if (error) {
    return <ErrorMessage error={error} />;
  }

  return (
    <PremiumOverlay isPremium={isPremium}>
      <div className="px-4 py-6">
        <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.ratingsSummary} />
        {isLoading ? (
          <TableSkeleton columns={columns.length} rows={3} />
        ) : (
          <CardTable
            columns={columns}
            items={items}
            tableKey="ratings-summary"
          />
        )}
      </div>
    </PremiumOverlay>
  );
};
