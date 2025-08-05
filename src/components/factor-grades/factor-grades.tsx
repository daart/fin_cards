import type { FC } from "react";

import { useFactorGradesState } from "./use-factor-grades-state";
import { CardTable } from "../card-table";
import { CardHeader } from "../card-header";
import { CARD_HEADERS_TITLE_BY_KEY } from "../constants";
import { PremiumOverlay } from "../premium-overlay";

interface FactorGradesProps {
  isPremium: boolean;
}

export const FactorGrades: FC<FactorGradesProps> = ({ isPremium }) => {
  const { items, loadingStatuses, columns } = useFactorGradesState();

  return (
    <PremiumOverlay isPremium={isPremium}>
      <div className="bg-white shadow-sm p-4">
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
