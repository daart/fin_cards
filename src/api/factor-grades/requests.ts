import { z } from "zod";
import type { FactorGradeResponse } from "../../interfaces/FactorGrade";
import { fetchJson } from "../client";
import { BASE_URL } from "../constants";

export const FACTOR_GRADES_URL = `${BASE_URL}/factor-grades`;

const factorGradeSchemas = {
  now: z.record(z.string(), z.object({ current: z.string() })),
  "3m": z.record(z.string(), z.string()),
  "6m": z.object({ data: z.array(z.tuple([z.string(), z.string()])) }),
};

export type FactorGradePeriod = keyof typeof factorGradeSchemas;

export const getFactorGrades = async ({
  period,
  signal,
}: {
  period: FactorGradePeriod;
  signal: AbortSignal;
}): Promise<FactorGradeResponse> => {
  const data = await fetchJson(`${FACTOR_GRADES_URL}/${period}`, { signal });
  return factorGradeSchemas[period].parse(data);
};
