import { Suspense, lazy } from "react";
import { FallbackLoader } from "../loaders";
import { useFinCardContainer } from "./use-fin-card-container";

const QuantRanking = lazy(() => import("../quant-ranking"));
const FactorGrades = lazy(() => import("../factor-grades"));
const RatingsSummary = lazy(() => import("../ratings-summary"));

export const FinCardContainer = () => {
  const { isPremium } = useFinCardContainer();

  return (
    <div className="p-3 space-y-6 bg-rose-100">
      {isPremium && (
        <>
          <Suspense
            fallback={<FallbackLoader loadingText="Loading Ratings Summary" />}
          >
            <RatingsSummary />
          </Suspense>
          <Suspense
            fallback={<FallbackLoader loadingText="Loading Factor Grades" />}
          >
            <FactorGrades />
          </Suspense>
        </>
      )}
      <Suspense
        fallback={<FallbackLoader loadingText="Loading Quant Rankings" />}
      >
        <QuantRanking />
      </Suspense>
    </div>
  );
};
