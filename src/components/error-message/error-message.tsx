import type { FC } from "react";

interface ErrorMessageProps {
  error: Error;
}

export const ErrorMessage: FC<ErrorMessageProps> = ({ error }) => {
  return <div data-testid="error-message">{error.message}</div>;
};
