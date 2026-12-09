import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/chapters.css';
import './styles/film.css';
import './styles/lightbox.css';
import { App } from './App';
import { NotFoundPage } from './components/NotFoundPage';

const rootEl = document.getElementById('root')!;
const isNotFound = Boolean(rootEl.querySelector('[data-page="404"]'));
const tree = (
  <StrictMode>
    {isNotFound ? <NotFoundPage /> : <App />}
  </StrictMode>
);

if (rootEl.firstElementChild) {
  hydrateRoot(rootEl, tree);
} else {
  createRoot(rootEl).render(tree);
}
