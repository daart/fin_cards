import { BASE_URL } from "../constants";

export const QUANT_RANKING_URL = `${BASE_URL}/quant-ranking`;

export const getQuantRanking = async () => {
  const response = await fetch(QUANT_RANKING_URL);
  return response.json();
};
