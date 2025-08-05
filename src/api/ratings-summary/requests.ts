import { BASE_URL } from "../constants";

export const ratingsUrl = `${BASE_URL}/ratings-summary`;

export const getRatingsSummary = async ({
  signal,
}: {
  signal: AbortSignal;
}) => {
  const response = await fetch(ratingsUrl, { signal });
  return response.json();
};
