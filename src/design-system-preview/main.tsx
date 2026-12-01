import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from '../app/providers';
import App from './App';
import '../design-system/styles/index.css';
import './preview.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Missing design system preview root element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
);