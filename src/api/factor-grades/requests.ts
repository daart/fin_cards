import { BASE_URL } from "../constants";

export const FACTOR_GRADES_URL = `${BASE_URL}/factor-grades`;

export const getFactorGrades = async ({
  period,
  signal,
}: {
  period: string;
  signal: AbortSignal;
}) => {
  const response = await fetch(`${BASE_URL}/factor-grades/${period}`, {
    signal,
  });
  return response.json();
};
