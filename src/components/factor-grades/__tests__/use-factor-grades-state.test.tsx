import type { UseQueryResult } from "@tanstack/react-query";
import { useFactorGradesState } from "../use-factor-grades-state";
import { customRenderHook } from "../../../testing-utils/custom-hook-renderer";
import {
  mockedFactorGradesNow,
  mockedFactorGrades3m,
  mockedFactorGrades6m,
} from "../../../testing-utils/mock-data";
import { getCurrentFactorGrades } from "../../../api/factor-grades/selectors";
import type { FactorGrade3Months } from "../../../interfaces/FactorGrade";

// Mock the API hooks
jest.mock("../../../api/factor-grades/hooks", () => ({
  useFactorGrades: jest.fn(),
}));

// Mock the app context (minimal - only for premium check)
jest.mock("../../../context/app/use-app-context", () => ({
  useAppContext: jest.fn(),
}));

import { useFactorGrades } from "../../../api/factor-grades/hooks";
import { useAppContext } from "../../../context/app/use-app-context";

const mockUseFactorGrades = useFactorGrades as jest.MockedFunction<
  typeof useFactorGrades
>;
const mockUseAppContext = useAppContext as jest.MockedFunction<
  typeof useAppContext
>;

// Helper function to create mock UseQueryResult
const createMockQueryResult = (
  data: FactorGrade3Months | undefined,
  isLoading = false
): UseQueryResult<FactorGrade3Months, Error> =>
  ({
    data,
    isLoading,
    isError: false,
    error: null,
  } as UseQueryResult<FactorGrade3Months, Error>);

describe("useFactorGradesState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default to premium user for most tests
    mockUseAppContext.mockReturnValue({
      user: { premium: true },
      isLoadingUser: false,
      errorUser: null,
    });
  });

  it("should call all three useFactorGrades hooks", () => {
    const transformedNow = getCurrentFactorGrades(mockedFactorGradesNow);
    const transformedFactorGrades6m =
      getCurrentFactorGrades(mockedFactorGrades6m);

    mockUseFactorGrades
      .mockReturnValueOnce(createMockQueryResult(transformedNow))
      .mockReturnValueOnce(createMockQueryResult(mockedFactorGrades3m))
      .mockReturnValueOnce(createMockQueryResult(transformedFactorGrades6m));

    customRenderHook(() => useFactorGradesState());

    expect(mockUseFactorGrades).toHaveBeenCalledTimes(3);
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(1, {
      period: "now",
      enabled: true,
    });
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(2, {
      period: "3m",
      enabled: true,
    });
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(3, {
      period: "6m",
      enabled: true,
    });
  });

  it("should map data correctly to items", () => {
    const transformedNow = getCurrentFactorGrades(mockedFactorGradesNow);
    const transformedFactorGrades6m =
      getCurrentFactorGrades(mockedFactorGrades6m);

    mockUseFactorGrades
      .mockReturnValueOnce(createMockQueryResult(transformedNow))
      .mockReturnValueOnce(createMockQueryResult(mockedFactorGrades3m))
      .mockReturnValueOnce(createMockQueryResult(transformedFactorGrades6m));

    const { result } = customRenderHook(() => useFactorGradesState());

    expect(result.current.items).toHaveLength(5);
    expect(result.current.items[0]).toEqual({
      factor: "Valuation",
      now: "F",
      "3m": "F",
      "6m": "F",
    });
  });

  it("should return correct loading statuses", () => {
    mockUseFactorGrades
      .mockReturnValueOnce(createMockQueryResult(undefined, true))
      .mockReturnValueOnce(createMockQueryResult(undefined, false))
      .mockReturnValueOnce(createMockQueryResult(undefined, true));

    const { result } = customRenderHook(() => useFactorGradesState());

    expect(result.current.loadingStatuses).toEqual({
      now: true,
      "3m": false,
      "6m": true,
    });
  });

  it("should return correct columns", () => {
    mockUseFactorGrades.mockReturnValue(createMockQueryResult({}));

    const { result } = customRenderHook(() => useFactorGradesState());

    expect(result.current.columns).toEqual([
      { accessorKey: "factor", header: "" },
      { accessorKey: "now", header: "Now" },
      { accessorKey: "3m", header: "3M" },
      { accessorKey: "6m", header: "6M" },
    ]);
  });

  it("should not enable 3m and 6m queries for non-premium users", () => {
    // Mock non-premium user
    mockUseAppContext.mockReturnValue({
      user: { premium: false },
      isLoadingUser: false,
      errorUser: null,
    });

    const transformedNow = getCurrentFactorGrades(mockedFactorGradesNow);

    mockUseFactorGrades
      .mockReturnValueOnce(createMockQueryResult(transformedNow, false))
      .mockReturnValueOnce(createMockQueryResult(undefined, false))
      .mockReturnValueOnce(createMockQueryResult(undefined, false));

    customRenderHook(() => useFactorGradesState());

    expect(mockUseFactorGrades).toHaveBeenCalledTimes(3);
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(1, {
      period: "now",
      enabled: true,
    });
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(2, {
      period: "3m",
      enabled: false,
    });
    expect(mockUseFactorGrades).toHaveBeenNthCalledWith(3, {
      period: "6m",
      enabled: false,
    });
  });

  it("should return mixed loadingStatuses and data depending on resolveValue from 3 different periods", () => {
    // Mock mixed states: now loading, 3m loaded, 6m failed/undefined
    mockUseFactorGrades
      .mockReturnValueOnce(createMockQueryResult(undefined, true)) // now loading
      .mockReturnValueOnce(createMockQueryResult(mockedFactorGrades3m, false)) // 3m loaded
      .mockReturnValueOnce(createMockQueryResult(undefined, false)); // 6m not loaded

    const { result } = customRenderHook(() => useFactorGradesState());

    // Check mixed loading statuses
    expect(result.current.loadingStatuses).toEqual({
      now: true,
      "3m": false,
      "6m": false,
    });

    // Check mixed data availability
    expect(result.current.items[0]).toEqual({
      factor: "Valuation",
      now: undefined, // loading
      "3m": "F", // loaded
      "6m": undefined, // not loaded
    });
  });
});
