import type { User } from "../../interfaces/User";
import type { ApiResponse } from "../interfaces";

export const getFormattedUser = (data: ApiResponse): User => {
  return {
    premium: Boolean(data?.premium) || false,
  };
};
