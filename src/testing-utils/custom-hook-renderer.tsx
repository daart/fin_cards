import { renderHook } from "@testing-library/react";
import { TestWrapperProvider } from "./test-wrapper-provider";

export const customRenderHook = <Result, Props>(
  hook: (props: Props) => Result,
  options = {}
) => renderHook(hook, { wrapper: TestWrapperProvider, ...options });
