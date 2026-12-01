import type { FC } from "react";

import { useFactorGradesState } from "./use-factor-grades-state";
import { CardTable } from "../card-table";
import { CardHeader } from "../card-header";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";
import { PremiumOverlay } from "../premium-overlay";
import { ErrorMessage } from "../error-message";

interface FactorGradesProps {
  isPremium: boolean;
}

export const FactorGrades: FC<FactorGradesProps> = ({ isPremium }) => {
  const { items, loadingStatuses, columns, error } = useFactorGradesState();

  if (error) {
    return <ErrorMessage message={error.message} />;
  }

  return (
    <PremiumOverlay isPremium={isPremium}>
      <div className="px-4 py-6">
        <CardHeader headerTitle={CARD_HEADERS_TITLE_BY_KEY.factorGrades} />
        <CardTable
          columns={columns}
          items={items}
          loadingStatuses={loadingStatuses}
          tableKey="factor-grades"
        />
      </div>
    </PremiumOverlay>
  );
};
