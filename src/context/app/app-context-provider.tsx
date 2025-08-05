import type { FC } from "react";
import { AppContext } from "./app-context";
import { useAppContextState } from "./use-app-state";

interface AppContextProviderProps {
  children: React.ReactNode;
}

export const AppContextProvider: FC<AppContextProviderProps> = ({
  children,
}) => {
  const appState = useAppContextState();

  return <AppContext.Provider value={appState}>{children}</AppContext.Provider>;
};
