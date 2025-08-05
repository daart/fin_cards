import { screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { FinCardContainer } from "../fin-card-container";
import {
  customRender,
  queryClient,
} from "../../../testing-utils/custom-renderer";
import * as userRequests from "../../../api/user/requests";
import * as quantRankingRequests from "../../../api/quant-ranking/requests";
import * as ratingsSummaryRequests from "../../../api/ratings-summary/requests";
import * as factorGradesRequests from "../../../api/factor-grades/requests";
import {
  mockedFreeUser,
  mockedPremiumUser,
  mockedQuantRankings,
  mockedRatingsSummary,
  mockedFactorGradesNow,
  mockedFactorGrades3m,
  mockedFactorGrades6m,
} from "../../../testing-utils/mock-data";

jest.mock("../../../api/user/requests");
jest.mock("../../../api/quant-ranking/requests");
jest.mock("../../../api/ratings-summary/requests");
jest.mock("../../../api/factor-grades/requests");

const mockedUserRequests = userRequests as jest.Mocked<typeof userRequests>;
const mockedQuantRankingRequests = quantRankingRequests as jest.Mocked<
  typeof quantRankingRequests
>;
const mockedRatingsSummaryRequests = ratingsSummaryRequests as jest.Mocked<
  typeof ratingsSummaryRequests
>;
const mockedFactorGradesRequests = factorGradesRequests as jest.Mocked<
  typeof factorGradesRequests
>;

describe("FinCardContainer", () => {
  afterEach(() => {
    jest.resetAllMocks();
    queryClient.clear();
  });

  const renderComponent = () => {
    return customRender(<FinCardContainer />);
  };

  it("should show overlays for a free user", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedFreeUser);
    mockedQuantRankingRequests.getQuantRanking.mockResolvedValue(
      mockedQuantRankings
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Ranked Overall")).toBeInTheDocument();
      expect(screen.getAllByTestId("premium-overlay")).toHaveLength(2);
    });
  });

  it("should show skeleton for quant ranking when loading", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockImplementation(
      () => new Promise(() => {})
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("table-skeleton")).toBeInTheDocument();
    });
  });

  it("should show all cards for a premium user", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockResolvedValue(
      mockedQuantRankings
    );
    mockedRatingsSummaryRequests.getRatingsSummary.mockResolvedValue(
      mockedRatingsSummary
    );
    mockedFactorGradesRequests.getFactorGrades
      .mockResolvedValueOnce(mockedFactorGradesNow)
      .mockResolvedValueOnce(mockedFactorGrades3m)
      .mockResolvedValueOnce(mockedFactorGrades6m);

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Ranked Overall")).toBeInTheDocument();
      expect(screen.getByText("Ratings Summary")).toBeInTheDocument();
      expect(screen.getByText("Factor Grades")).toBeInTheDocument();
    });
  });

  it("should handle partial data for factor grades", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockResolvedValue(
      mockedQuantRankings
    );
    mockedRatingsSummaryRequests.getRatingsSummary.mockResolvedValue(
      mockedRatingsSummary
    );
    mockedFactorGradesRequests.getFactorGrades.mockImplementation(
      ({ period }: { period: string }) => {
        if (period === "now") {
          return Promise.resolve(mockedFactorGradesNow);
        }
        if (period === "3m") {
          return new Promise(() => {}); // Simulate loading
        }
        if (period === "6m") {
          return Promise.resolve(mockedFactorGrades6m);
        }
        return Promise.reject(new Error(`Unexpected period: ${period}`));
      }
    );

    renderComponent();

    const factorGradesLoaders = within(
      screen.getByTestId("factor-grades-table")
    ).getAllByTestId("skeleton-loader");

    await waitFor(() => {
      expect(screen.getAllByText("D-")).toHaveLength(1);
      expect(screen.getAllByText("C")).toHaveLength(2);
      expect(factorGradesLoaders).toHaveLength(5);
    });
  });
});
