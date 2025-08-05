import { useAppContext } from "../../context/app";

export const useFinCardContainer = () => {
  const { user } = useAppContext();

  return { isPremium: user?.premium };
};
