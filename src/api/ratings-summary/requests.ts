import { z } from "zod";
import type { AnalystRating } from "../../interfaces/AnalystRating";
import { fetchJson } from "../client";
import { BASE_URL } from "../constants";

export const ratingsUrl = `${BASE_URL}/ratings-summary`;

const ratingsSummarySchema = z.record(
  z.string(),
  z.object({ rating: z.string(), score: z.number() })
);

export const getRatingsSummary = async ({
  signal,
}: {
  signal: AbortSignal;
}): Promise<AnalystRating> => {
  const data = await fetchJson(ratingsUrl, { signal });
  return ratingsSummarySchema.parse(data);
};
