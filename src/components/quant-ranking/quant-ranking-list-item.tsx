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
        <b className="font-bold">{value.rank}</b> out of{" "}
        <b className="font-bold">{value.total}</b>
      </span>
    );
  };

  return (
    <li className="flex justify-between columns-2sm py-1">
      <div className="text-left ">{quantTitle}</div>
      <div className="text-right text-blue-600 dark:text-sky-400 w-1/2">
        {getValueContent()}
      </div>
    </li>
  );
};
