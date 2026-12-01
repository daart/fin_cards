import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { HttpError } from "../../../api/errors";
import { ratingsSummaryKeys } from "../../../api/ratings-summary/keys";
import { getRatingsSummary } from "../../../api/ratings-summary/requests";
import type { AnalystRating } from "../../../interfaces/AnalystRating";
import { mockedRatingsSummary } from "../../../testing-utils/mock-data";
import { RatingsSummary } from "../ratings-summary";

jest.mock("../../../api/ratings-summary/requests", () => ({
  getRatingsSummary: jest.fn(),
}));

const requestRatings = jest.mocked(getRatingsSummary);

const renderRatingsSummary = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <RatingsSummary isPremium />
    </QueryClientProvider>
  );

  return queryClient;
};

const deferResponse = () => {
  let resolve!: (data: AnalystRating) => void;
  const promise = new Promise<AnalystRating>((resolveResponse) => {
    resolve = resolveResponse;
  });

  return { promise, resolve };
};

describe("RatingsSummary", () => {
  beforeEach(() => {
    requestRatings.mockReset();
  });

  it("shows a skeleton before rendering the ratings", async () => {
    const response = deferResponse();
    requestRatings.mockReturnValueOnce(response.promise);
    renderRatingsSummary();

    expect(screen.getByRole("heading", { name: "Ratings Summary" })).toBeVisible();
    const skeleton = screen.getByTestId("table-skeleton");
    expect(within(skeleton).getAllByTestId("table-skeleton-row")).toHaveLength(3);
    expect(within(skeleton).getAllByTestId("table-skeleton-cell")).toHaveLength(9);

    response.resolve(mockedRatingsSummary);

    const table = await screen.findByRole("table");
    expect(within(table).getByRole("cell", { name: "SA Analysts" })).toBeVisible();
    expect(within(table).getByRole("cell", { name: "Wall Street" })).toBeVisible();
    expect(within(table).getByRole("cell", { name: "4.13" })).toBeVisible();
  });

  it("retries an initial failure once and displays the returned ratings", async () => {
    const response = deferResponse();
    requestRatings
      .mockRejectedValueOnce(new HttpError(429, undefined))
      .mockReturnValueOnce(response.promise);
    renderRatingsSummary();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Failed to load ratings summary.");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    fireEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    const retryButton = await screen.findByRole("button", { name: "Retrying..." });
    expect(retryButton).toBeDisabled();
    fireEvent.click(retryButton);

    response.resolve(mockedRatingsSummary);

    expect(await screen.findByRole("table")).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(requestRatings).toHaveBeenCalledTimes(2);
  });

  it("keeps loaded ratings visible after a failed refresh and retries locally", async () => {
    const response = deferResponse();
    requestRatings
      .mockResolvedValueOnce(mockedRatingsSummary)
      .mockRejectedValueOnce(new HttpError(503, undefined))
      .mockReturnValueOnce(response.promise);
    const queryClient = renderRatingsSummary();
    const table = await screen.findByRole("table");

    await act(async () => {
      await queryClient.refetchQueries({ queryKey: ratingsSummaryKeys.all });
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Showing the last loaded data.");
    expect(screen.getByRole("table")).toBe(table);
    expect(within(table).getByRole("cell", { name: "4.13" })).toBeVisible();
    expect(screen.queryByTestId("table-skeleton")).not.toBeInTheDocument();

    fireEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: "Retrying..." })).toBeDisabled();
    expect(within(table).getByRole("cell", { name: "4.13" })).toBeVisible();

    response.resolve({
      ...mockedRatingsSummary,
      Wall_Street: { rating: "BUY", score: 4.5 },
    });

    expect(await within(table).findByRole("cell", { name: "4.5" })).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(requestRatings).toHaveBeenCalledTimes(3);
  });

  it.each([401, 403])(
    "hides the loaded ratings when refresh returns HTTP %s",
    async (status) => {
      requestRatings
        .mockResolvedValueOnce(mockedRatingsSummary)
        .mockRejectedValueOnce(new HttpError(status, undefined));
      const queryClient = renderRatingsSummary();
      expect(await screen.findByRole("table")).toBeVisible();

      await act(async () => {
        await queryClient.refetchQueries({ queryKey: ratingsSummaryKeys.all });
      });

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Access to ratings summary was denied."
      );
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    }
  );
});
