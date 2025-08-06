type FallbackLoaderProps = {
  loadingText?: string;
};

export const FallbackLoader = ({
  loadingText = "Loading...",
}: FallbackLoaderProps) => (
  <div
    className="transition-opacity duration-500 opacity-100 flex flex-col items-center justify-center"
    data-testid="fallback-loader"
  >
    <div
      className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600`}
    />
    <div className="text-center text-sm text-gray-500">{loadingText}</div>
  </div>
);
