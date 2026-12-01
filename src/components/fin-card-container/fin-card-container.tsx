import { QuantRanking } from "../quant-ranking";
import { FactorGrades } from "../factor-grades";
import { RatingsSummary } from "../ratings-summary";
import { useFinCardContainer } from "./use-fin-card-container";
import { factorGradesKeys } from "../../api/factor-grades/keys";
import { quantRankingKeys } from "../../api/quant-ranking/keys";
import { ratingsSummaryKeys } from "../../api/ratings-summary/keys";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";
import { CardSection } from "../card-section";
import { ErrorMessage } from "../error-message";
import { FallbackLoader } from "../loaders";

export const FinCardContainer = () => {
  const { isPremium, resetQuery, isLoadingUser, errorUser } =
    useFinCardContainer();

  if (errorUser) {
    return <ErrorMessage message={errorUser.message} />;
  }

  if (isLoadingUser) {
    return <FallbackLoader loadingText="Loading user data..." />;
  }

  return (
    <div className="w-full space-y-4 md:space-y-6 p-4 bg-rose-50">
      <CardSection
        title={CARD_HEADERS_TITLE_BY_KEY.ratingsSummary}
        resetKeys={[isPremium]}
        resetErrorBoundary={() => resetQuery([...ratingsSummaryKeys.all])}
      >
        <RatingsSummary isPremium={isPremium} />
      </CardSection>

      <CardSection
        title={CARD_HEADERS_TITLE_BY_KEY.factorGrades}
        resetKeys={[isPremium]}
        resetErrorBoundary={() => resetQuery([...factorGradesKeys.all])}
      >
        <FactorGrades isPremium={isPremium} />
      </CardSection>

      <CardSection
        title={CARD_HEADERS_TITLE_BY_KEY.quantRanking}
        resetKeys={[isPremium]}
        resetErrorBoundary={() => resetQuery([...quantRankingKeys.all])}
      >
        <QuantRanking />
      </CardSection>
    </div>
  );
};
