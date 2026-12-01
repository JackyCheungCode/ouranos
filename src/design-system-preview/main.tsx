import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '../components/primitives/primitives.css';
import './preview.css';

const rootElement = document.getElementById('ouranos-design-system-root');

if (!rootElement) {
  throw new Error('Missing design system preview root element.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);