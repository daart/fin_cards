export interface Rating {
  rating: string;
  score: number;
}

export interface AnalystRating {
  [key: string]: Rating;
}

export interface QuantRankings {
  ratings: AnalystRating;
}

export interface RatingsSummary {
  [key: string]: string | QuantRankings;
}
