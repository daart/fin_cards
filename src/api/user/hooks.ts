import { useQuery } from "@tanstack/react-query";
import { userKeys } from "./keys";
import { getUser } from "./requests";
import type { BaseQueryOptions } from "../interfaces";
import type { ApiResponse } from "../interfaces";

export const useUser = <TOutput = ApiResponse>(
  options: BaseQueryOptions<ApiResponse, TOutput> = {}
) => {
  const { enabled = true, select } = options;

  return useQuery({
    queryKey: userKeys.details,
    queryFn: getUser,
    enabled,
    select,
  });
};
