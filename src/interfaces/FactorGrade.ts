export interface FactorGradeNow {
  [key: string]: {
    current: string;
  };
}

export interface FactorGrade3Months {
  [key: string]: string;
}

export interface FactorGrade6Months {
  data: [string, string][];
}
