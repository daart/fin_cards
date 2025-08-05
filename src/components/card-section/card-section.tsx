import { ErrorBoundary } from "react-error-boundary";
import type { ReactNode } from "react";
import { ErrorFallback } from "../error-fallback";

interface CardSectionProps {
  children: ReactNode;
  title: string;
  resetKeys?: unknown[];
  resetErrorBoundary: () => void;
}

export const CardSection = ({
  children,
  title,
  resetKeys = [],
  resetErrorBoundary,
}: CardSectionProps) => {
  return (
    <ErrorBoundary
      fallback={
        <ErrorFallback
          error={new Error(`Something went wrong with ${title}`)}
          resetErrorBoundary={resetErrorBoundary}
        />
      }
      resetKeys={resetKeys}
    >
      {children}
    </ErrorBoundary>
  );
};
