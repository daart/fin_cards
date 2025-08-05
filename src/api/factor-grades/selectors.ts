import { isFactorGradeNow, isFactorGrade6Months } from "../../types/guards";
import type { FactorGrade3Months } from "../../interfaces/FactorGrade";
import type { ApiResponse } from "../interfaces";

export const getCurrentFactorGrades = (factorGrades: ApiResponse) => {
  if (isFactorGrade6Months(factorGrades)) {
    return factorGrades?.data?.reduce((acc, [factor, grade]) => {
      acc[factor] = grade;
      return acc;
    }, {} as FactorGrade3Months);
  }

  if (isFactorGradeNow(factorGrades)) {
    return Object.entries(factorGrades).reduce((acc, [factor, grade]) => {
      acc[factor] = grade.current;
      return acc;
    }, {} as FactorGrade3Months);
  }

  return factorGrades;
};
