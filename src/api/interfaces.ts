export interface BaseQueryOptions<TInput, TOutput = TInput> {
  enabled?: boolean;
  select?: (data: TInput) => TOutput;
}

export interface FormattedRankings {
  [key: string]: string | RankingData;
}

export interface RankingData {
  rank: number;
  total: number;
}
