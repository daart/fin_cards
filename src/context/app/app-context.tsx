import { createContext } from "react";
import type { User } from "../../interfaces/User";

export type AppContextType = {
  isLoadingUser: boolean;
  user: User;
  errorUser: string | null;
};

export const AppContext = createContext<AppContextType | null>(null);
