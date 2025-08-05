import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { AppContextProvider } from "../context/app/app-context-provider";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false, // Disable retries for faster tests
    },
  },
});

interface WrapperProps {
  children: ReactNode;
}

export const TestWrapperProvider = ({ children }: WrapperProps) => (
  <QueryClientProvider client={queryClient}>
    <AppContextProvider>{children}</AppContextProvider>
  </QueryClientProvider>
);
