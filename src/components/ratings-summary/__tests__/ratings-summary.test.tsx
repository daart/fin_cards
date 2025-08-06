import { screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { RatingsSummary } from "../ratings-summary";
import type { UseQueryResult } from "@tanstack/react-query";
import { customRender } from "../../../testing-utils/custom-renderer";
import { mockedRatingsSummary } from "../../../testing-utils/mock-data";
import { getFormattedRatingsSummary } from "../../../api/ratings-summary/selectors";

jest.mock("../../../api/ratings-summary/hooks", () => ({
  useRatings: jest.fn(),
}));

import { useRatings } from "../../../api/ratings-summary/hooks";
import type { TableItem } from "../../../interfaces/Table";

const mockUseRatings = useRatings as jest.MockedFunction<typeof useRatings>;

interface RenderComponentProps {
  isPremium: boolean;
}
describe("RatingsSummary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const defaultProps = {
    isPremium: true,
  };

  const renderComponent = (newProps?: RenderComponentProps) => {
    const bulkProps = { ...defaultProps, ...newProps };
    return customRender(<RatingsSummary {...bulkProps} />);
  };

  it("should render ratings summary component and display data from response mock", async () => {
    const formattedData = getFormattedRatingsSummary(mockedRatingsSummary);
    mockUseRatings.mockReturnValue({
      data: formattedData,
      isLoading: false,
      isError: false,
      error: null,
    } as UseQueryResult<TableItem[], Error>);

    renderComponent();

    expect(screen.getByText("Ratings Summary")).toBeInTheDocument();

    const labelCells = await screen.findAllByTestId("card-table-label-cell");
    const valueCells = await screen.findAllByTestId("card-table-value-cell");

    await waitFor(() => {
      expect(labelCells[0]).toHaveTextContent("SA Analysts");
      expect(valueCells[0]).toHaveTextContent("HOLD");
      expect(valueCells[1]).toHaveTextContent("3");
    });

    await waitFor(() => {
      expect(labelCells[1]).toHaveTextContent("Wall Street");
      expect(valueCells[2]).toHaveTextContent("BUY");
      expect(valueCells[3]).toHaveTextContent("4.13");
    });
  });

  it("should show table skeleton while fetching data", async () => {
    mockUseRatings.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
    } as UseQueryResult<TableItem[], Error>);

    renderComponent();

    const skeletonTable = await screen.findByTestId("table-skeleton");
    const skeletonRows = await screen.findAllByTestId("table-skeleton-row");
    const skeletonCells = await screen.findAllByTestId("table-skeleton-cell");

    expect(skeletonRows).toHaveLength(3);
    expect(skeletonCells).toHaveLength(9);

    expect(skeletonTable).toBeInTheDocument();
  });

  it("should render the error message when the API call fails", async () => {
    const errorMessage = "Failed to fetch ratings";
    mockUseRatings.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error(errorMessage),
    } as UseQueryResult<TableItem[], Error>);

    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        errorMessage
      );
    });
  });
});
