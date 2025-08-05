import { useRatingsSummary } from "./use-ratings-summary";
import { CardHeader } from "../card-header";
import { CardTable } from "../card-table";
import { TableSkeleton } from "../loaders";

const RatingsSummary = () => {
  const { items, columns, isLoading } = useRatingsSummary();

  return (
    <div className="bg-white shadow-sm p-4">
      <CardHeader headerTitle="Ratings Summary" />
      {isLoading ? (
        <TableSkeleton columns={columns.length} rows={3} />
      ) : (
        <CardTable columns={columns} items={items} loadingStatuses={{}} />
      )}
    </div>
  );
};

export default RatingsSummary;
