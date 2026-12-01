import { useRatingsSummary } from "./use-ratings-summary";
import { HttpError } from "../../api/errors";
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
  const { data, columns, error, errorUpdateCount, fetchStatus, isPending, refetch } =
    useRatingsSummary();
  const accessDenied =
    error instanceof HttpError && (error.status === 401 || error.status === 403);
  const showTable = data !== undefined && !accessDenied;
  const isRetryingInitialLoad = isPending && errorUpdateCount > 0;
  const showError = error !== null || isRetryingInitialLoad;
  const errorMessage = showTable
    ? "Failed to refresh ratings summary. Showing the last loaded data."
    : "Failed to load ratings summary.";

  return (
    <PremiumOverlay isPremium={isPremium}>
      <div className="px-4 py-6">
        <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.ratingsSummary} />
        {showError && (
          <ErrorMessage
            message={accessDenied ? "Access to ratings summary was denied." : errorMessage}
            onRetry={
              accessDenied ? undefined : () => void refetch({ cancelRefetch: false })
            }
            isRetrying={fetchStatus !== "idle"}
          />
        )}
        {isPending && !showError && (
          <TableSkeleton columns={columns.length} rows={3} />
        )}
        {showTable && (
          <CardTable
            columns={columns}
            items={data}
            tableKey="ratings-summary"
          />
        )}
      </div>
    </PremiumOverlay>
  );
};
