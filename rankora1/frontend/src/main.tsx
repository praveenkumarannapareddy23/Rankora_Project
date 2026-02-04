import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function renderErrorToDOM(message: string) {
  const root = document.getElementById('root');
  if (!root) return;
  root.innerHTML = `<div style="font-family:system-ui,Arial; padding:20px; color:#b91c1c; background:#fff7f7; border:1px solid #fecaca;">
    <h2>Application Error</h2>
    <pre style="white-space:pre-wrap">${message}</pre>
  </div>`;
}

try {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
} catch (err: unknown) {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  console.error('Render error:', err);
  renderErrorToDOM(msg);
}

window.addEventListener('error', (ev) => {
  console.error('Global error captured:', (ev as ErrorEvent).error || (ev as ErrorEvent).message);
  renderErrorToDOM(String((ev as ErrorEvent).error || (ev as ErrorEvent).message || 'Unknown error'));
});

window.addEventListener('unhandledrejection', (ev) => {
  console.error('Unhandled rejection:', (ev as PromiseRejectionEvent).reason);
  const reason = (ev as PromiseRejectionEvent).reason;
  renderErrorToDOM(String((reason && (reason as any).stack) || reason || 'Unhandled promise rejection'));
});
