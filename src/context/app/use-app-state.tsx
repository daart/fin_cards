import { useUser } from "../../api/user/hooks";

export const useAppContextState = () => {
  const {
    data: user,
    isLoading: isLoadingUser,
    error,
  } = useUser();

  return {
    user: user || { premium: false },
    isLoadingUser,
    errorUser: error,
  };
};
