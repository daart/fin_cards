import type { FC } from "react";
import type { RankingData } from "../../api/interfaces";

interface QuantRankingListItemProps {
  quantTitle: string;
  value: string | RankingData;
}

export const QuantRankingListItem: FC<QuantRankingListItemProps> = ({
  quantTitle,
  value,
}) => {
  const getValueContent = () => {
    if (typeof value === "string") {
      return <span>{value}</span>;
    }

    return (
      <span>
        <b className="font-bold" data-testid="quant-ranking-rank">
          {value.rank}
        </b>{" "}
        out of{" "}
        <b className="font-bold" data-testid="quant-ranking-total">
          {value.total}
        </b>
      </span>
    );
  };

  return (
    <li className="flex justify-between items-center columns-2sm py-2">
      <div
        className="text-left text-sm md:text-base"
        data-testid="quant-ranking-title"
      >
        {quantTitle}
      </div>
      <div className="text-right text-blue-600 dark:text-sky-400 w-1/2 text-sm md:text-base">
        {getValueContent()}
      </div>
    </li>
  );
};
