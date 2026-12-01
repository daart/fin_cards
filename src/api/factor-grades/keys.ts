import type { FactorGradePeriod } from "./requests";

export const FACTOR_GRADES_PREFIX = "factor-grades";

export const factorGradesKeys = {
  all: [FACTOR_GRADES_PREFIX] as const,
  period: (period: FactorGradePeriod) => [FACTOR_GRADES_PREFIX, period] as const,
};
