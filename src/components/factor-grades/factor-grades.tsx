import type { FC } from "react";

import { useFactorGradesState } from "./use-factor-grades-state";
import { CardTable } from "../card-table";
import { CardHeader } from "../card-header";

const FactorGrades: FC = () => {
  const { items, loadingStatuses, columns } = useFactorGradesState();

  return (
    <div className="bg-white shadow-sm p-4">
      <CardHeader headerTitle="Factor Grades" />
      <CardTable
        columns={columns}
        items={items}
        loadingStatuses={loadingStatuses}
      />
    </div>
  );
};

export default FactorGrades;
