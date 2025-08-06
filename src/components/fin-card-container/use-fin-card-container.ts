import { useQueryClient } from "@tanstack/react-query";
import { useAppContext } from "../../context/app";

export const useFinCardContainer = () => {
  const queryClient = useQueryClient();
  const { user, isLoadingUser, errorUser } = useAppContext();

  const resetQuery = (queryKey: string[]) => {
    queryClient.invalidateQueries({ queryKey });
    queryClient.resetQueries({ queryKey });
  };

  return { isPremium: user?.premium, resetQuery, isLoadingUser, errorUser };
};
