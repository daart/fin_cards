import type { ApiResponse } from "../interfaces";
import type { FormattedRankings, RankingData } from "../interfaces";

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
  data: ApiResponse
): FormattedRankings => {
  const { rankings, sector, industry } = data;

  const result: FormattedRankings = {};

  if (sector) result[SECTOR_LABELS.sector] = sector as string;
  if (industry) result[SECTOR_LABELS.industry] = industry as string;

  if (rankings) {
    const rankingsData = rankings as Record<string, RankingData>;

    if (rankingsData.overall) {
      result[RANKING_LABELS.overall] = rankingsData.overall;
    }
    if (rankingsData.sector) {
      result[RANKING_LABELS.sector] = rankingsData.sector;
    }
    if (rankingsData.industry_specific) {
      result[RANKING_LABELS.industry_specific] = rankingsData.industry_specific;
    }
  }

  return result;
};
