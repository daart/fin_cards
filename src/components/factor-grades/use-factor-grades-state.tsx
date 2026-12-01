import { useMemo } from "react";
import { useFactorGrades } from "../../api/factor-grades/hooks";
import { useAppContext } from "../../context/app";

import { FACTORS, FACTOR_GRADES_COLUMNS } from "../card-table/constants";
import type { TableItem } from "../../interfaces/Table";

const FACTOR_GRADES_KEYS = {
  NOW: "now",
  LAST_3MONTHS: "3m",
  LAST_6MONTHS: "6m",
} as const;

export const useFactorGradesState = () => {
  const { user } = useAppContext();

  const {
    data: factorGradesNow,
    isLoading: isFactorGradesNowLoading,
    error: factorGradesNowError,
  } = useFactorGrades({ period: FACTOR_GRADES_KEYS.NOW, enabled: true });

  const {
    data: factorGradesLast3Months,
    isLoading: isFactorGradesLast3MonthsLoading,
    error: factorGradesLast3MonthsError,
  } = useFactorGrades({
    period: FACTOR_GRADES_KEYS.LAST_3MONTHS,
    enabled: user?.premium,
  });

  const {
    data: factorGradesLast6Months,
    isLoading: isFactorGradesLast6MonthsLoading,
    error: factorGradesLast6MonthsError,
  } = useFactorGrades({
    period: FACTOR_GRADES_KEYS.LAST_6MONTHS,
    enabled: user?.premium,
  });

  // Memoize items to prevent unnecessary recalculations
  const items = useMemo(() => {
    return FACTORS.map((factor) => ({
      factor,
      now: factorGradesNow?.[factor],
      "3m": factorGradesLast3Months?.[factor],
      "6m": factorGradesLast6Months?.[factor],
    }));
  }, [factorGradesNow, factorGradesLast3Months, factorGradesLast6Months]);

  // Memoize loading statuses
  const loadingStatuses = useMemo(
    () => ({
      now: isFactorGradesNowLoading,
      "3m": isFactorGradesLast3MonthsLoading,
      "6m": isFactorGradesLast6MonthsLoading,
    }),
    [
      isFactorGradesNowLoading,
      isFactorGradesLast3MonthsLoading,
      isFactorGradesLast6MonthsLoading,
    ]
  );

  return {
    items: items as TableItem[],
    loadingStatuses,
    columns: FACTOR_GRADES_COLUMNS,
    error:
      factorGradesNowError ||
      factorGradesLast3MonthsError ||
      factorGradesLast6MonthsError,
  };
};
