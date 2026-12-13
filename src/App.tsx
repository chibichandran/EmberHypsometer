import { ErrorBoundary } from './ui/ErrorBoundary';
import { GameViewport } from './ui/GameViewport';

export function App() {
  return (
    <ErrorBoundary fallbackTitle="Ember Hypsometer Display Interrupted">
      <GameViewport />
    </ErrorBoundary>
  );
}

export default App;
