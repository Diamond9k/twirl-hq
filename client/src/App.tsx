import ErrorBoundary from "./components/ErrorBoundary";
import HQ from "./pages/HQ";

function App() {
  return (
    <ErrorBoundary>
      <HQ />
    </ErrorBoundary>
  );
}

export default App;
