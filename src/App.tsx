import { ErrorBoundary } from "react-error-boundary";
import { FinCardContainer } from "./components";
import { AppContextProvider } from "./context/app";

function App() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-stale-50 font-mono p-4 overflow-x-hidden">
      <main className="w-full max-w-screen-md mx-auto">
        <ErrorBoundary fallback={<div>Error</div>}>
          <AppContextProvider>
            <FinCardContainer />
          </AppContextProvider>
        </ErrorBoundary>
      </main>
    </div>
  );
}

export default App;
