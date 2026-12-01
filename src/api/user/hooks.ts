import { useQuery } from "@tanstack/react-query";
import { userKeys } from "./keys";
import { getUser } from "./requests";

export const useUser = () => {
  return useQuery({
    queryKey: userKeys.details,
    queryFn: ({ signal }) => getUser(signal),
  });
};
