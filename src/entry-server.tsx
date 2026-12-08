import { renderToString } from 'react-dom/server';
import { App } from './App';
import { NotFoundPage } from './components/NotFoundPage';

export function renderApp(): string {
  return renderToString(<App />);
}

export function renderNotFound(): string {
  return renderToString(<NotFoundPage />);
}
