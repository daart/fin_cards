import type { FC } from "react";

interface CardHeaderProps {
  headerTitle: string;
}

export const CardHeader: FC<CardHeaderProps> = ({ headerTitle }) => {
  return (
    <h3 className="text-2xl font-semibold text-slate-400 tracking-tight mb-3">
      {headerTitle}
    </h3>
  );
};
