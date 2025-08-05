import { render, type RenderOptions } from "@testing-library/react";
import { TestWrapperProvider } from "./test-wrapper-provider";

export const customRender = (
  ui: React.ReactElement,
  options: RenderOptions = {}
) => render(ui, { wrapper: TestWrapperProvider, ...options });

export * from "@testing-library/react";
export { queryClient } from "./test-wrapper-provider";
