import { screen, waitFor } from "@testing-library/react";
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
      expect(screen.getAllByTestId("premium-overlay")).toHaveLength(2);
      expect(screen.getByText("Quant Ranking")).toBeInTheDocument();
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

  it("should show the main loader when user data is loading", async () => {
    mockedUserRequests.getUser.mockImplementation(() => new Promise(() => {}));

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("fallback-loader")).toBeInTheDocument();
      expect(screen.getByText("Loading user data...")).toBeInTheDocument();
    });
  });

  it("should show the main error message when user data fetching fails", async () => {
    const errorMessage = "Failed to fetch user data";
    mockedUserRequests.getUser.mockRejectedValue(new Error(errorMessage));

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        errorMessage
      );
    });
  });
});
