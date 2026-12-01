interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export const ErrorMessage = ({
  message,
  onRetry,
  isRetrying = false,
}: ErrorMessageProps) => (
  <div role="alert" data-testid="error-message">
    <p>{message}</p>

    {onRetry && (
      <button
        type="button"
        className="my-2 rounded border border-current px-3 py-1 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? "Retrying..." : "Try again"}
      </button>
    )}
  </div>
);
