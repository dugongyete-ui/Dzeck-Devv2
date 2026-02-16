import { RemixBrowser } from '@remix-run/react';
import { startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';

if ((window as any).__remixContext && !(window as any).__remixContext.url) {
  (window as any).__remixContext.url = window.location.pathname + window.location.search;
}

startTransition(() => {
  hydrateRoot(document.getElementById('root')!, <RemixBrowser />);
});
