import type {
  FactorGradeNow,
  FactorGrade6Months,
} from "../interfaces/FactorGrade";

export const isFactorGradeNow = (obj: unknown): obj is FactorGradeNow => {
  if (typeof obj !== "object" || obj === null) return false;
  return Object.values(obj).every(
    (value) =>
      typeof value === "object" &&
      value !== null &&
      "current" in value &&
      typeof value.current === "string"
  );
};

export const isFactorGrade6Months = (
  obj: unknown
): obj is FactorGrade6Months => {
  if (typeof obj !== "object" || obj === null) return false;
  if (!("data" in obj) || !Array.isArray(obj.data)) return false;
  return obj.data.every(
    (item) =>
      Array.isArray(item) &&
      item.length === 2 &&
      typeof item[0] === "string" &&
      typeof item[1] === "string"
  );
};
