import type { FormattedRankings } from "../interfaces";
import type { QuantRankingResponse } from "./requests";

export const RANKING_LABELS = {
  overall: "Ranked Overall",
  sector: "Ranked in Sector",
  industry_specific: "Ranked in Industry",
};

export const SECTOR_LABELS = {
  sector: "Sector",
  industry: "Industry",
};

export const getFormattedQuantRankings = (
  data: QuantRankingResponse
): FormattedRankings => {
  const { rankings, sector, industry } = data;

  const result: FormattedRankings = {};

  if (sector) result[SECTOR_LABELS.sector] = sector;
  if (industry) result[SECTOR_LABELS.industry] = industry;

  if (rankings) {
    if (rankings.overall) {
      result[RANKING_LABELS.overall] = rankings.overall;
    }
    if (rankings.sector) {
      result[RANKING_LABELS.sector] = rankings.sector;
    }
    if (rankings.industry_specific) {
      result[RANKING_LABELS.industry_specific] = rankings.industry_specific;
    }
  }

  return result;
};
