export interface ApiResponse {
  [key: string]: unknown;
}

export interface BaseQueryOptions<TInput = ApiResponse, TOutput = TInput> {
  enabled?: boolean;
  select?: (data: TInput) => TOutput;
}

export interface FactorGradeQueryOptions extends BaseQueryOptions {
  period: string;
}

export interface FormattedRankings {
  [key: string]: string | RankingData;
}

export interface RankingData {
  rank: number;
  total: number;
}
