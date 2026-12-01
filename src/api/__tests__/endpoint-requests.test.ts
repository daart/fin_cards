/** @jest-environment node */

import { ZodError } from "zod";
import {
  mockedFactorGrades3m,
  mockedFactorGrades6m,
  mockedFactorGradesNow,
  mockedFreeUser,
  mockedQuantRankings,
  mockedRatingsSummary,
} from "../../testing-utils/mock-data";
import { BASE_URL } from "../constants";
import { getFactorGrades } from "../factor-grades/requests";
import { getQuantRanking } from "../quant-ranking/requests";
import { getRatingsSummary } from "../ratings-summary/requests";
import { getUser } from "../user/requests";

const requests = [
  { path: "/user", request: getUser, data: mockedFreeUser },
  { path: "/quant-ranking", request: getQuantRanking, data: mockedQuantRankings },
  {
    path: "/ratings-summary",
    request: (signal: AbortSignal) => getRatingsSummary({ signal }),
    data: mockedRatingsSummary,
  },
  {
    path: "/factor-grades/now",
    request: (signal: AbortSignal) => getFactorGrades({ period: "now", signal }),
    data: mockedFactorGradesNow,
  },
  {
    path: "/factor-grades/3m",
    request: (signal: AbortSignal) => getFactorGrades({ period: "3m", signal }),
    data: mockedFactorGrades3m,
  },
  {
    path: "/factor-grades/6m",
    request: (signal: AbortSignal) => getFactorGrades({ period: "6m", signal }),
    data: mockedFactorGrades6m,
  },
];

describe("API requests", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(requests)(
    "accepts the response fixture for $path and forwards the signal",
    async ({ path, request, data }) => {
      const { signal } = new AbortController();
      const fetchMock = jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(Response.json(data));

      await expect(request(signal)).resolves.toEqual(data);
      expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}${path}`, { signal });
    }
  );

  it("uses the requested period to validate Factor Grades", async () => {
    const { signal } = new AbortController();
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json(mockedFactorGrades3m));

    await expect(getFactorGrades({ period: "6m", signal })).rejects.toBeInstanceOf(
      ZodError
    );
  });

  it("rejects a Ratings Summary score with the wrong type", async () => {
    const { signal } = new AbortController();
    const data = { SA_Analysts: { rating: "HOLD", score: "3" } };
    jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(data));

    await expect(getRatingsSummary({ signal })).rejects.toBeInstanceOf(ZodError);
  });

  it("rejects a Quant Ranking rank with the wrong type", async () => {
    const data = { rankings: { overall: { rank: "825", total: 4455 } } };
    jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(data));

    await expect(getQuantRanking()).rejects.toBeInstanceOf(ZodError);
  });

  it("reports HTTP failure for a success-shaped response", async () => {
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json(mockedQuantRankings, { status: 500 }));

    await expect(getQuantRanking()).rejects.toMatchObject({
      name: "HttpError",
      status: 500,
    });
  });

  it("reports the status of an HTTP error with a plain-text body", async () => {
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("Unavailable", { status: 503 }));

    await expect(getQuantRanking()).rejects.toMatchObject({
      name: "HttpError",
      status: 503,
      body: undefined,
    });
  });

  it("propagates cancellation while reading an HTTP error body", async () => {
    const controller = new AbortController();
    const abort = new DOMException("Aborted", "AbortError");
    const response = Response.json({}, { status: 503 });
    jest.spyOn(response, "json").mockImplementation(async () => {
      controller.abort(abort);
      throw abort;
    });
    jest.spyOn(globalThis, "fetch").mockResolvedValue(response);

    await expect(getQuantRanking(controller.signal)).rejects.toBe(abort);
  });
});
