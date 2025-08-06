type FallbackLoaderProps = {
  loadingText?: string;
};

export const FallbackLoader = ({
  loadingText = "Loading...",
}: FallbackLoaderProps) => (
  <div
    className="transition-opacity duration-500 opacity-100 flex flex-col items-center justify-center min-w-[320px] min-h-[640px]"
    data-testid="fallback-loader"
    aria-label={loadingText}
  >
    <div
      className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 h-32 w-32`}
    />
    <div className="text-center text-xl text-semibold text-gray-500 mt-8">
      {loadingText}
    </div>
  </div>
);
