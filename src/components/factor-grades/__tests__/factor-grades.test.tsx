import { screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { FactorGrades } from "../factor-grades";
import {
  customRender,
  queryClient,
} from "../../../testing-utils/custom-renderer";
import * as factorGradesRequests from "../../../api/factor-grades/requests";
import * as userRequests from "../../../api/user/requests";
import {
  mockedPremiumUser,
  mockedFactorGradesNow,
  mockedFactorGrades3m,
  mockedFactorGrades6m,
} from "../../../testing-utils/mock-data";

jest.mock("../../../api/factor-grades/requests");
jest.mock("../../../api/user/requests");

const mockedFactorGradesRequests = factorGradesRequests as jest.Mocked<
  typeof factorGradesRequests
>;
const mockedUserRequests = userRequests as jest.Mocked<typeof userRequests>;

describe("FactorGrades", () => {
  afterEach(() => {
    jest.resetAllMocks();
    queryClient.clear();
  });

  const renderComponent = () => {
    return customRender(<FactorGrades isPremium={true} />);
  };

  it("should render all data correctly when all periods are loaded", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedFactorGradesRequests.getFactorGrades.mockImplementation(
      ({ period }: { period: string }) => {
        if (period === "now") return Promise.resolve(mockedFactorGradesNow);
        if (period === "3m") return Promise.resolve(mockedFactorGrades3m);
        if (period === "6m") return Promise.resolve(mockedFactorGrades6m);
        return Promise.reject(new Error("Unexpected period"));
      }
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getAllByText("F")).toHaveLength(3);
      expect(screen.getAllByText("C-")).toHaveLength(2);
      expect(screen.getAllByText("C")).toHaveLength(3);
      expect(screen.getAllByText("A+")).toHaveLength(3);
      expect(screen.getAllByText("B+")).toHaveLength(1);
      expect(screen.getAllByText("B-")).toHaveLength(1);

      expect(screen.queryByTestId("skeleton-loader")).not.toBeInTheDocument();
    });
  });

  it("should handle partial loading state correctly", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedFactorGradesRequests.getFactorGrades.mockImplementation(
      ({ period }: { period: string }) => {
        if (period === "now") return Promise.resolve(mockedFactorGradesNow);
        if (period === "3m") return new Promise(() => {});
        if (period === "6m") return Promise.resolve(mockedFactorGrades6m);
        return Promise.reject(new Error("Unexpected period"));
      }
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getAllByText("F")).toHaveLength(2);
      expect(screen.getAllByText("C")).toHaveLength(2);
      expect(screen.getAllByText("A+")).toHaveLength(2);

      const table = screen.getByTestId("factor-grades-table");
      const skeletons = within(table).getAllByTestId("skeleton-loader");
      expect(skeletons).toHaveLength(5);
    });
  });

  it("should show skeletons for all value columns when all periods are loading", async () => {
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedFactorGradesRequests.getFactorGrades.mockImplementation(
      () => new Promise(() => {})
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Valuation")).toBeInTheDocument();
      expect(screen.getByText("Growth")).toBeInTheDocument();

      const table = screen.getByTestId("factor-grades-table");
      const skeletons = within(table).getAllByTestId("skeleton-loader");
      expect(skeletons).toHaveLength(15);
    });
  });

  it("should render an error message if an API call fails", async () => {
    const errorMessage = "API Error: Could not fetch factor grades.";
    mockedUserRequests.getUser.mockResolvedValue(mockedPremiumUser);
    mockedFactorGradesRequests.getFactorGrades.mockImplementation(
      ({ period }: { period: string }) => {
        if (period === "now") return Promise.resolve(mockedFactorGradesNow);
        if (period === "3m") return Promise.reject(new Error(errorMessage)); // Simulate error
        if (period === "6m") return Promise.resolve(mockedFactorGrades6m);
        return Promise.reject(new Error("Unexpected period"));
      }
    );

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        errorMessage
      );

      expect(
        screen.queryByTestId("factor-grades-table")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("skeleton-loader")).not.toBeInTheDocument();
    });
  });
});
