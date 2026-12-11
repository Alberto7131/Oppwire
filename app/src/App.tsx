import { KitchenSink } from './kitchen/KitchenSink';

export function App() {
  if (import.meta.env.DEV && location.pathname === '/kitchen-sink') return <KitchenSink />;
  return <div>Oppwire</div>;
}
