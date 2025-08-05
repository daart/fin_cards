import { screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import FactorGrades from "../factor-grades";
import { customRender } from "../../../testing-utils/custom-renderer";
import {
  mockedFactorGradesNow,
  mockedFactorGrades3m,
  mockedFactorGrades6m,
} from "../../../testing-utils/mock-data";
import { getCurrentFactorGrades } from "../../../api/factor-grades/selectors";

// Mock the API hook
jest.mock("../../../api/factor-grades/hooks", () => ({
  useFactorGrades: jest.fn(),
}));

// Mock the app context (for premium user)
jest.mock("../../../context/app/use-app-context", () => ({
  useAppContext: () => ({
    user: { premium: true },
    isLoadingUser: false,
    errorUser: null,
  }),
}));

import { useFactorGrades } from "../../../api/factor-grades/hooks";
const mockUseFactorGrades = useFactorGrades as jest.MockedFunction<
  typeof useFactorGrades
>;

describe("FactorGrades (integration, all periods loaded)", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Transform mock data as the selector would
    const now = getCurrentFactorGrades(mockedFactorGradesNow);
    const threeM = mockedFactorGrades3m;
    const sixM = getCurrentFactorGrades(mockedFactorGrades6m);

    mockUseFactorGrades
      .mockReturnValueOnce({
        data: now,
        isLoading: false,
        isError: false,
        error: null,
      } as any)
      .mockReturnValueOnce({
        data: threeM,
        isLoading: false,
        isError: false,
        error: null,
      } as any)
      .mockReturnValueOnce({
        data: sixM,
        isLoading: false,
        isError: false,
        error: null,
      } as any);
  });

  it("renders all value cells with correct content for all periods", async () => {
    customRender(<FactorGrades />);
    // Wait for the table to render
    const valueCells = await screen.findAllByTestId("card-table-value-cell");

    // Build expected values in row-major order: [now, 3m, 6m] for each factor
    const expected = [
      // Valuation
      mockedFactorGradesNow.Valuation.current,
      mockedFactorGrades3m.Valuation,
      mockedFactorGrades6m.data.find(([f]) => f === "Valuation")![1],
      // Growth
      mockedFactorGradesNow.Growth.current,
      mockedFactorGrades3m.Growth,
      mockedFactorGrades6m.data.find(([f]) => f === "Growth")![1],
      // Profitability
      mockedFactorGradesNow.Profitability.current,
      mockedFactorGrades3m.Profitability,
      mockedFactorGrades6m.data.find(([f]) => f === "Profitability")![1],
      // Momentum
      mockedFactorGradesNow.Momentum.current,
      mockedFactorGrades3m.Momentum,
      mockedFactorGrades6m.data.find(([f]) => f === "Momentum")![1],
      // Revisions
      mockedFactorGradesNow.Revisions.current,
      mockedFactorGrades3m.Revisions,
      mockedFactorGrades6m.data.find(([f]) => f === "Revisions")![1],
    ];

    // Assert each value cell matches the expected content
    valueCells.forEach((cell, idx) => {
      expect(cell).toHaveTextContent(expected[idx]);
    });
  });
});
