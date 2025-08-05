import { useQuery } from "@tanstack/react-query";
import { factorGradesKeys } from "./keys";
import { getFactorGrades } from "./requests";
import { getCurrentFactorGrades } from "./selectors";
import type { FactorGradeQueryOptions } from "../interfaces";

export const useFactorGrades = ({
  period,
  enabled,
  select = getCurrentFactorGrades,
}: FactorGradeQueryOptions) => {
  return useQuery({
    queryKey: factorGradesKeys.period(period),
    queryFn: ({ signal }) => getFactorGrades({ period, signal }),
    enabled,
    select,
  });
};
