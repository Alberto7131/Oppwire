import { SelectionProvider } from './app/selection';
import { Shell } from './app/Shell';
import { StoreProvider } from './data/store';
import { KitchenSink } from './kitchen/KitchenSink';

export function App() {
  if (import.meta.env.DEV && location.pathname === '/kitchen-sink') return <KitchenSink />;
  return (
    <StoreProvider>
      <SelectionProvider>
        <Shell />
      </SelectionProvider>
    </StoreProvider>
  );
}
