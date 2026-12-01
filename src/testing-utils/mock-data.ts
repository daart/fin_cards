import type { FactorGrade6Months } from "../interfaces/FactorGrade";

export const mockedPremiumUser = {
  premium: true,
};

export const mockedFreeUser = {
  premium: false,
};

export const mockedFactorGradesNow = {
  Valuation: {
    current: "F",
  },
  Growth: {
    current: "D-",
  },
  Profitability: {
    current: "A+",
  },
  Momentum: {
    current: "B+",
  },
  Revisions: {
    current: "B-",
  },
};

export const mockedFactorGrades3m = {
  Valuation: "F",
  Growth: "C-",
  Profitability: "A+",
  Momentum: "C-",
  Revisions: "C",
};

export const mockedFactorGrades6m: FactorGrade6Months = {
  data: [
    ["Growth", "D"],
    ["Profitability", "A+"],
    ["Valuation", "F"],
    ["Momentum", "C"],
    ["Revisions", "C"],
  ],
};

export const mockedQuantRankings = {
  sector: "Information Technology",
  industry: "Technology Hardware, Storage and Peripherals",
  rankings: {
    overall: {
      rank: 825,
      total: 4455,
    },
    sector: {
      rank: 105,
      total: 552,
    },
    industry_specific: {
      rank: 8,
      total: 28,
    },
  },
};

export const mockedRatingsSummary = {
  SA_Analysts: {
    rating: "HOLD",
    score: 3,
  },
  Wall_Street: {
    rating: "BUY",
    score: 4.13,
  },
  Quant: {
    rating: "HOLD",
    score: 3.47,
  },
};
