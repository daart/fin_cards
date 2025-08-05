import { useUser } from "../../api/user/hooks";
import { getFormattedUser } from "../../api/user/selectors";

export const useAppContextState = () => {
  const {
    data: user,
    isLoading: isLoadingUser,
    error,
  } = useUser({
    select: getFormattedUser,
  });

  return {
    user: user || { premium: false },
    isLoadingUser,
    errorUser: error?.message || null,
  };
};
