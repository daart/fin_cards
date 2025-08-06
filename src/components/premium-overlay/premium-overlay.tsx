import type { FC } from "react";

interface PremiumOverlayProps {
  children: React.ReactNode;
  isPremium: boolean;
  aspectRatio?: string;
}

export const PremiumOverlay: FC<PremiumOverlayProps> = ({
  children,
  isPremium,
  aspectRatio = "1/4",
}) => {
  if (isPremium) return <>{children}</>;

  return (
    <div className="relative" data-testid="premium-overlay">
      {children}
      <div
        className={`absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 backdrop-blur-sm transition-opacity duration-500 ease-in-out ${aspectRatio}`}
        aria-label="Premium feature"
        role="dialog"
      >
        <button
          onClick={() => {
            // on go to premium subscription page
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transform hover:scale-105 transition-transform duration-300"
          aria-label="Upgrade to premium to unlock this feature"
        >
          Go Premium to unlock this feature
        </button>
      </div>
    </div>
  );
};
