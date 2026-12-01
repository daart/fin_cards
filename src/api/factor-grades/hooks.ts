import { useQuery } from "@tanstack/react-query";
import type {
  FactorGrade3Months,
  FactorGradeResponse,
} from "../../interfaces/FactorGrade";
import type { BaseQueryOptions } from "../interfaces";
import { factorGradesKeys } from "./keys";
import { getFactorGrades, type FactorGradePeriod } from "./requests";
import { getCurrentFactorGrades } from "./selectors";

interface FactorGradeQueryOptions
  extends BaseQueryOptions<FactorGradeResponse, FactorGrade3Months> {
  period: FactorGradePeriod;
}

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
