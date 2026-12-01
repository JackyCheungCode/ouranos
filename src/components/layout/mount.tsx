import { FluentProvider } from '@fluentui/react-components';
import { createRoot } from 'react-dom/client';
import { ouranosTheme } from '../../design-system/theme';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { TermsOfUsePage } from '../../pages/legal/TermsOfUsePage';
import { CookiePolicyPage } from '../../pages/legal/CookiePolicyPage';
import { PrivacyPolicyPage } from '../../pages/legal/PrivacyPolicyPage';
import { PrivacyRequestPage } from '../../pages/legal/PrivacyRequestPage';
import { NewsUpdatesPage } from '../../pages/brand/NewsUpdatesPage';
import { ContactPage } from '../../pages/contact/ContactPage';
import { AboutUsPage } from '../../pages/brand/AboutUsPage';
import { EngineeringToolsPage } from '../../pages/engineering-tools/EngineeringToolsPage';
import { VehicleFitmentFinderPage } from '../../pages/vehicle-fitment-finder/VehicleFitmentFinderPage';
import '../../design-system/styles/fluent-compat.css';

const headerMount = document.getElementById('ouranos-react-header-root');
const footerMount = document.getElementById('ouranos-react-footer-root');
const pageMount = document.getElementById('ouranos-react-page-root');
const currentPath = window.location.pathname.replace(/\/+$/, '');

if (headerMount) {
  createRoot(headerMount).render(<FluentProvider theme={ouranosTheme}><SiteHeader /></FluentProvider>);
}
if (footerMount) {
  createRoot(footerMount).render(<FluentProvider theme={ouranosTheme}><SiteFooter /></FluentProvider>);
}
if (pageMount) {
  const page = currentPath === '/vehicle-fitment-finder'
    ? <VehicleFitmentFinderPage />
    : currentPath === '/engineering-tools'
    ? <EngineeringToolsPage />
    : currentPath === '/about-us'
    ? <AboutUsPage />
    : currentPath === '/contact'
    ? <ContactPage />
    : currentPath === '/news-updates'
    ? <NewsUpdatesPage />
    : currentPath === '/terms-of-use'
    ? <TermsOfUsePage />
    : currentPath === '/cookie-policy'
      ? <CookiePolicyPage />
      : currentPath === '/privacy-policy'
        ? <PrivacyPolicyPage />
        : currentPath === '/privacy-request'
          ? <PrivacyRequestPage />
          : null;
  if (page) createRoot(pageMount).render(<FluentProvider theme={ouranosTheme}>{page}</FluentProvider>);
}
