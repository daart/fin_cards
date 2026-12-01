import { isFactorGradeNow, isFactorGrade6Months } from "../../types/guards";
import type {
  FactorGrade3Months,
  FactorGradeResponse,
} from "../../interfaces/FactorGrade";

export const getCurrentFactorGrades = (
  factorGrades: FactorGradeResponse
): FactorGrade3Months => {
  if (isFactorGrade6Months(factorGrades)) {
    return Object.fromEntries(factorGrades.data);
  }

  if (isFactorGradeNow(factorGrades)) {
    return Object.fromEntries(
      Object.entries(factorGrades).map(
        ([factor, grade]) => [factor, grade.current] as const
      )
    );
  }

  return factorGrades;
};
