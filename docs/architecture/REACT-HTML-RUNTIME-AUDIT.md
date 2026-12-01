# React Migration — Verified HTML Runtime Audit

Audit branch: `feature/ouranos-react-fluentui-migration`

The repository tree contains 44 HTML files: 37 public route documents, one separate admin document, and six shared layout partials. The public HTML documents are still the actual page runtime. The existing React bootstrap is not mounted by these route documents.

## Verified findings

### React mount status

A direct inspection of the following representative public routes found no `id="root"` mount point:

- `/`
- `/about-us/`
- `/account/`
- `/cast-wheel-collection/`
- `/configure/`
- `/contact/`
- `/cookie-policy/`
- `/customize/`
- `/discover/`
- `/engineering-tools/`
- `/fitment-guide/`
- `/forged-wheels/` and its taxonomy subroutes
- `/forged-wheels/collection/`
- `/my-garage/`
- `/news-updates/`
- `/privacy-policy/`
- `/privacy-request/`
- `/technical-support/`
- `/terms-of-use/`
- `/vehicle-fitment-finder/`
- `/wheel-enquiry/`
- `/wheel-offset-calculator/`
- `/wheel-product/`
- `/wheel-tire-fitment-calculator/`
- `/wheel-trends/` and sampled vehicle detail routes

This confirms that `src/main.tsx` is currently a bootstrap scaffold, not the site-wide application entry. The current page content and interactions are served by HTML documents and page-specific scripts.

### Page runtime coupling

Observed page script ownership includes:

| Page family | Existing runtime |
|---|---|
| Brand/About | `src/pages/brand/main.js` |
| Cast collection | `src/pages/cast-wheel-collection/main.js` |
| Configure | `src/pages/configure/main.js` |
| Customize | `src/pages/customize/main.js` |
| Discover | `src/pages/discover/main.js` |
| Fitment guide | `src/pages/fitment-guide/main.js` |
| Forged taxonomy | `src/pages/forged-taxonomy/main.js` |
| Forged collection | `src/pages/forged-wheel-collection/main.js` |
| My Garage | `src/pages/my-garage/main.js` |
| Legal | `src/pages/legal/main.js` |
| Vehicle Fitment Finder | `src/pages/vehicle-fitment-finder/main.js` |
| Wheel enquiry/product | `src/pages/wheel-experience/enquiry.js`, `product.js` |
| Offset calculator | `src/pages/wheel-offset-calculator/main.js` |
| Tire fitment calculator | `src/pages/wheel-tire-fitment-calculator/main.js` |
| Wheel Trends | `src/pages/wheel-trends/main.js`, `vehicle.js` |

Several routes intentionally have no page script and are content-only pages. They still need to be moved into the React route tree without losing their metadata or content.

### PDS custom-element usage

PDS elements are embedded directly in the page HTML, not only in React components. Confirmed examples:

- Content primitives: `p-text`, `p-heading`, `p-display`
- Actions/navigation: `p-button`, `p-button-pure`, `p-link-pure`
- Form controls: `p-input-text`, `p-input-number`, `p-input-email`, `p-input-tel`, `p-textarea`, `p-select`, `p-select-option`, `p-checkbox`
- Complex controls: `p-stepper-horizontal`, `p-stepper-horizontal-item`, `p-inline-notification`, `p-icon`

The most interaction-heavy confirmed routes are Configure, Customize, Discover, Fitment Guide, Vehicle Fitment Finder, Wheel Enquiry, Wheel & Tire Fitment Calculator, and Privacy Request.

### Migration implications

1. This is a multi-page-to-React application migration, not a component-library swap.
2. Each page's business logic must be separated from DOM querying and custom-element event contracts before it is moved into React.
3. Content-only pages should be migrated early after the shared shell and route metadata framework are stable.
4. Form-heavy and calculator pages should be migrated only after a typed component/form foundation and behavior fixtures exist.
5. The existing HTML files must remain as controlled entry/redirect/SEO documents until the React route replacement is proven; deleting them prematurely would break Vite's current multi-page build and direct URLs.
6. Do not remove PDS package imports until all PDS custom elements, partial injections, styles, tests, and admin-panel dependencies have replacements.

## Recommended implementation order

1. React app shell, route registry, metadata model, Ouranos theme and error boundaries.
2. React Header, mega menu/sidebar, Footer and AI Assistant, with visual regression baselines.
3. Content-only pages and legal pages.
4. Product catalogue and vehicle trend pages.
5. My Garage, account and enquiry flows.
6. Fitment tools, configurator and calculators.
7. Admin Panel.
8. PDS dependency, loader, partial and asset removal; source and build-output scans.

## Validation status

This is a static source audit only. No npm install, typecheck, unit test, browser test, production build or Wrangler deployment was executed as part of this audit. Items above are findings, not claims of runtime verification.


## React vertical slice status — 2026-12-02

The Home HTML document now mounts two React islands: `SiteHeader` and `SiteFooter`. The main Home content, page scripts, AI assistant panel, and PDS custom elements remain on the legacy HTML runtime. This is a shared-shell migration slice, not a full Home page migration.

- `src/components/layout/mount.tsx` mounts the two islands independently under `FluentProvider`.
- `vite.config.ts` replaces the Home shared header/footer partials with React mount points only; other public routes retain legacy shared partials.
- The legacy header controller is skipped on Home; the existing AI assistant controller remains active through its preserved DOM contract.
- The Home template still receives PDS partials and loader because its body continues to contain PDS custom elements. Removing those injections now would break the remaining legacy content.
- `fluent-compat.css` no longer imposes a global focus outline over Fluent UI controls; Fluent owns its native focus treatment.
- The preview workflow for commit `6d0aceb` completed successfully. The follow-up Header sizing/alignment adjustment is commit `3078db9` and requires its own preview run before acceptance.

Visual screenshot comparison and browser interaction testing have not yet been completed. Do not mark the shared shell visually accepted until desktop and mobile comparisons, keyboard navigation, Drawer dismissal, AI panel opening, and footer navigation are verified.


## Public shared-shell rollout — 2026-12-02

The React shared shell has been expanded from Home to all public HTML entries. The Vite transform now replaces each public page's shared header/footer mount points with React islands, injects the shared React mount module, and retains the legacy AI assistant panel/controller contract. Admin Panel remains excluded from the public shared shell.

The legacy header controller is no longer injected on public pages. The shared `header.css` stylesheet is still injected because it also contains banner/video presentation rules used by legacy page bodies; it is not equivalent to the old Header controller. The page body continues to use existing PDS custom elements and PDS partial/loader injection, so PDS is not yet removable.

Spot checks confirmed that `about-us/index.html`, `terms-of-use/index.html`, and `vehicle-fitment-finder/index.html` contain both shared header/footer markers. Their page bodies remain legacy HTML (104, 6, and 2 PDS custom-element openings respectively in the sampled source). Admin Panel is intentionally unchanged.

This change is an all-public-pages shared-shell migration, not full React page migration. It still requires successful preview build/deploy and desktop/mobile browser regression before acceptance.


## First full React page migration — Terms of Use — 2026-12-02

The `/terms-of-use/` page now has a dedicated React implementation at `src/pages/legal/TermsOfUsePage.tsx`. The Vite HTML transform replaces only the legacy `main.legal-shell` body region with a React mount point; document language, title, description, shared header/footer, route URL and legal stylesheet remain in the HTML entry. The React page uses Fluent UI v9 Text, Link and Button components, while preserving the existing legal page composition classes and page copy.

This route no longer requires PDS custom elements in its page body. PDS template partial injection remains globally configured pending migration of the other public pages and a deliberate dependency-removal phase. This route still needs preview build verification, browser visual review, link checks and keyboard/accessibility regression before acceptance.

The Terms of Use entry now uses a dedicated stylesheet without PDS CSS imports, and its Vite HTML transform bypasses PDS component/font/icon partials and loader injection. This makes the route an isolated React + Fluent UI page while retaining its original SEO head and shared React shell. Other legacy routes continue using PDS until migrated.


## Cookie Policy React migration — 2026-12-02

The `/cookie-policy/` route now has a dedicated React page at `src/pages/legal/CookiePolicyPage.tsx`. It preserves the six policy sections, in-page navigation anchors, effective/updated dates, contact address and cross-links to Privacy Policy, Data Privacy Request and Contact. The route retains its existing HTML document title, description, language, URL and shared React header/footer.

The route uses a dedicated PDS-free stylesheet copied from the legal page layout baseline. The Vite transform replaces the legacy `main.legal-shell` body with a React mount point and bypasses PDS template partial and loader injection for this route. The React mount selects the page by normalized pathname. The legacy shared layout/banner and AI assistant contracts remain unchanged.

The Cookie Policy migration is implemented but not accepted until the latest branch commit passes CI/build and preview deployment, followed by browser visual, responsive, link and keyboard checks. Other public routes and Admin Panel remain on their existing implementations.


## Privacy Policy and Data Privacy Request React migration — 2026-12-02

The `/privacy-policy/` route now renders `PrivacyPolicyPage.tsx` with Fluent UI v9 Text, Link and Button components. Its nine policy sections, original copy, effective date, legal links and SEO document metadata are retained. The old legal PDS runtime and page script are no longer required on this route.

The `/privacy-request/` route now renders `PrivacyRequestPage.tsx` using native Fluent UI v9 Field, Input, Select, Textarea, Checkbox, Button and MessageBar components. The React form preserves the existing `POST /api/privacy-requests` contract and field names (`full_name`, `email`, `country`, `request_type`, `details`, `acknowledgement`, `website` honeypot), request type values, validation requirements, success reference, error messaging and D1 persistence endpoint. The Worker handler and D1 schema are unchanged.

Both routes retain their HTML URL, title, description and shared React header/footer. Their page body is mounted into the same React legal-page root, and Vite skips legacy PDS partial/loader injection. The legal-page E2E checks were updated to target the React shared shell and native Fluent UI privacy form. These migrations are implemented; final acceptance depends on CI/build/preview and browser E2E results.


## News & Updates React migration — 2026-12-02

The `/news-updates/` route now renders `src/pages/brand/NewsUpdatesPage.tsx` using Fluent UI v9 Text and Button components. The original editorial copy, empty-state message, CTA destinations, document title and description remain. The existing page-specific hero and editorial CSS is retained; the former PDS page markup is replaced by a React mount point, and the route bypasses PDS partial/runtime injection. Shared React Header/Footer are retained. The responsive News E2E assertion now targets the React shared header. Acceptance remains pending the latest preview build/deployment and browser E2E validation.


## Contact page React migration — 2026-12-02

The `/contact/` route now renders `src/pages/contact/ContactPage.tsx` using Fluent UI v9 Text, Link and Button components. The existing contact channels, email/telephone/WhatsApp destinations, Chengdu address, business-hours text, location imagery and CTA routes are retained. The page uses a dedicated PDS-free stylesheet derived from the existing page CSS; only selectors targeting replaced PDS heading/text elements were adapted. The existing HTML title, description and URL remain, and the page body is replaced by a React mount point. Legacy PDS partial/runtime injection is skipped for the route while the React shared Header/Footer remain in place. Acceptance remains pending build, preview and browser responsive checks.


## About Us React migration — 2026-12-02

The `/about-us/` route now renders `src/pages/brand/AboutUsPage.tsx` within the shared React shell. All ten original content sections are retained: brand identity, point of view, engineering philosophy, forged/cast manufacturing routes, materials and engineering, customer challenges, quality assurance, project development, global partnerships, and OURANOS commitment. Original engineering caveats, illustrative-image disclosures, imagery references, CTA destinations, title, description and route are retained. Typography and actions use Fluent UI v9 Text and Button; page-specific layout and imagery remain in CSS. The dedicated stylesheet removes PDS imports, PDS theme variables and PDS custom-element selectors, replacing them with Fluent UI theme tokens and semantic HTML selectors. The route bypasses PDS partial/runtime injection and mounts the React page with the shared React Header/Footer. Playwright coverage now asserts ten sections, CTA targets, absence of PDS page elements and responsive overflow at mobile/tablet/desktop widths. Preview build and browser E2E acceptance remain pending for this commit.


## Engineering Tools landing React migration — 2026-12-02

The `/engineering-tools/` route now renders `src/pages/engineering-tools/EngineeringToolsPage.tsx` with Fluent UI v9 Text and Button components. The ten existing tool cards, destinations, imagery, descriptions, hero copy and engineering-review CTA are retained. The original page-specific layout was extracted into a dedicated PDS-free stylesheet; the shared catalogue stylesheet (which imports PDS) was removed from this route. Existing document title and description remain. Vite replaces the original main content with the React mount root, keeps the React shared Header/Footer, and bypasses PDS template/runtime injection. Playwright coverage asserts all ten cards, key destinations, Fluent UI actions, absence of PDS page elements and responsive overflow at mobile/tablet/desktop widths. Preview build/deployment and browser E2E acceptance are pending.


## Vehicle Fitment Finder React / Fluent UI migration — 2026-12-02

The `/vehicle-fitment-finder/` route now mounts `VehicleFitmentFinderPage.tsx` within the shared React shell. Market, manufacturer, model, year and modification selectors use Fluent UI v9 Select; VIN and enquiry fields use Fluent UI Field/Input/Textarea/Checkbox; page actions use Fluent UI Button, including dynamically rendered product selection actions. The existing Wheel Size API paths and query contract (`/api/wheel-size/*`), product catalogue endpoint (`/api/products`), VIN decoder behavior, fitment screening logic, report generation and enquiry POST contract (`/api/fitment-requests`) are retained. The imperative business logic is isolated from PDS custom elements and now operates on native select elements mounted by Fluent UI. A dedicated stylesheet removes the legacy PDS shared catalogue CSS import. Vite hands the page body to React and skips PDS template injection while retaining global React Header/Footer and original SEO metadata. E2E tests cover global market selection, cascading vehicle lookup, OEM references, product screening, report selection, enquiry submission, unavailable API behavior, VIN restrictions, and PDS element absence. Preview build/deploy and browser E2E acceptance are pending.
