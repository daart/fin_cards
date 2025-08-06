import { screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QuantRanking } from "../quant-ranking";
import {
  customRender,
  queryClient,
} from "../../../testing-utils/custom-renderer";
import * as quantRankingRequests from "../../../api/quant-ranking/requests";
import * as userRequests from "../../../api/user/requests";
import {
  mockedPremiumUser,
  mockedQuantRankings,
} from "../../../testing-utils/mock-data";

jest.mock("../../../api/quant-ranking/requests");
jest.mock("../../../api/user/requests");

const mockedQuantRankingRequests = quantRankingRequests as jest.Mocked<
  typeof quantRankingRequests
>;
const mockedUserRequests = userRequests as jest.Mocked<typeof userRequests>;

describe("QuantRanking", () => {
  afterEach(() => {
    jest.resetAllMocks();
    queryClient.clear();
  });

  const renderComponent = () => {
    return customRender(<QuantRanking />);
  };

  it("should render the skeleton loader when data is loading", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockImplementation(
      () => new Promise(() => {}) // Simulate a pending promise
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("table-skeleton")).toBeInTheDocument();
    });
  });

  it("should render the error message when the API call fails", async () => {
    const errorMessage = "Failed to fetch quant rankings";
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockRejectedValue(
      new Error(errorMessage)
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it("should render the quant rankings data correctly on success", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedQuantRankingRequests.getQuantRanking.mockResolvedValue(
      mockedQuantRankings
    );

    renderComponent();

    const qunatRanks = await screen.findAllByTestId("quant-ranking-rank");
    const quantTotals = await screen.findAllByTestId("quant-ranking-total");

    await waitFor(() => {
      expect(qunatRanks).toHaveLength(3);
      expect(quantTotals).toHaveLength(3);

      expect(qunatRanks[0]).toHaveTextContent("825");
      expect(quantTotals[0]).toHaveTextContent("4455");

      expect(qunatRanks[1]).toHaveTextContent("105");
      expect(quantTotals[1]).toHaveTextContent("552");

      expect(qunatRanks[2]).toHaveTextContent("8");
      expect(quantTotals[2]).toHaveTextContent("28");

      expect(screen.queryByTestId("table-skeleton")).not.toBeInTheDocument();
    });
  });
});
