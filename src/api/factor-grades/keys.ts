export const FACTOR_GRADES_PREFIX = "factor-grades";

export const factorGradesKeys = {
  all: [FACTOR_GRADES_PREFIX] as const,
  period: (period: string) => [FACTOR_GRADES_PREFIX, period] as const,
};
