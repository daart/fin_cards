import { ErrorBoundary } from "react-error-boundary";
import { FinCardContainer } from "./components";
import { AppContextProvider } from "./context/app";

function App() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-stale-50 font-mono">
      <ErrorBoundary fallback={<div>Error</div>}>
        <AppContextProvider>
          <FinCardContainer />
        </AppContextProvider>
      </ErrorBoundary>
    </div>
  );
}

export default App;
