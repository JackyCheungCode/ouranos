import { FluentProvider } from '@fluentui/react-components';
import { createRoot } from 'react-dom/client';
import { ouranosTheme } from '../../design-system/theme';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TermsOfUsePage } from '../../pages/legal/TermsOfUsePage';
import { CookiePolicyPage } from '../../pages/legal/CookiePolicyPage';
import '../../design-system/styles/fluent-compat.css';

const headerMount = document.getElementById('ouranos-react-header-root');
const footerMount = document.getElementById('ouranos-react-footer-root');

if (headerMount) {
  createRoot(headerMount).render(
    <FluentProvider theme={ouranosTheme}>
      <SiteHeader />
    </FluentProvider>,
  );
} else if (pageMount && currentPath === '/cookie-policy') {
  createRoot(pageMount).render(
    <FluentProvider theme={ouranosTheme}>
      <CookiePolicyPage />
    </FluentProvider>,
  );
}

if (footerMount) {
  createRoot(footerMount).render(
    <FluentProvider theme={ouranosTheme}>
      <SiteFooter />
    </FluentProvider>,
  );
}

const pageMount = document.getElementById('ouranos-react-page-root');
if (pageMount && window.location.pathname.replace(/\/+$/, '') === '/terms-of-use') {
  createRoot(pageMount).render(
    <FluentProvider theme={ouranosTheme}>
      <TermsOfUsePage />
    </FluentProvider>,
  );
}
