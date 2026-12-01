import { z } from "zod";
import { fetchJson } from "../client";
import { BASE_URL } from "../constants";

export const QUANT_RANKING_URL = `${BASE_URL}/quant-ranking`;

const rankingSchema = z.object({ rank: z.number(), total: z.number() });

const quantRankingSchema = z.object({
  sector: z.string().nullish(),
  industry: z.string().nullish(),
  rankings: z
    .object({
      overall: rankingSchema.nullish(),
      sector: rankingSchema.nullish(),
      industry_specific: rankingSchema.nullish(),
    })
    .nullish(),
});

export type QuantRankingResponse = z.infer<typeof quantRankingSchema>;

export const getQuantRanking = async (
  signal?: AbortSignal
): Promise<QuantRankingResponse> => {
  const data = await fetchJson(QUANT_RANKING_URL, { signal });
  return quantRankingSchema.parse(data);
};
