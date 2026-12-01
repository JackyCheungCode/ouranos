# Ouranos React + Fluent UI v9 Migration

## Decision record

- Frontend direction: migrate the public website and administration UI to React.
- Component foundation: Fluent UI React Components v9 (`@fluentui/react-components`).
- Brand layer: retain Ouranos-owned design tokens and theme configuration; Fluent UI supplies accessible component primitives and interaction patterns, not the Ouranos visual identity.
- PDS: transitional coexistence is allowed during migration; the target state removes all Porsche Design System packages, Web Components, partial injectors, styles, assets, and tests.
- Backend: keep the Cloudflare Worker entrypoint (`src/index.ts`), D1, R2, Queues, Vectorize, AI bindings, and existing API contracts unless a separate backend decision is approved.
- Deployment: preview only during migration. No production deployment without explicit approval.

## Verified repository baseline

Base branch: `main`  
Base commit: `e9114ef854fee88a93e0d37e4972eed1ed878ef8`

The current site is a multi-page HTML application, not a React SPA. Vite discovers HTML entry points recursively. The root `index.html` contains page markup and PDS custom elements. `src/main.tsx` mounts only an empty `AppProviders` wrapper, and that provider currently imports `PorscheDesignSystemProvider`. The Vite config imports PDS partials and transforms HTML to inject PDS resources and shared layout markup. Shared Header/Sidebar/Footer are HTML partials injected at build time. Several page scripts directly create or inspect PDS custom elements.

There are 37 public HTML route entry points (listed in `routes.json`), plus a separate `admin-panel/index.html`. This count is based on repository HTML entry files and should be revalidated against redirects, query-driven states, and Worker routes before route cutover.

## Target architecture

- React 19 + TypeScript, mounted from a single application entry.
- React Router with explicit route definitions and lazy-loaded page modules.
- `@fluentui/react-components` v9 with a single root `FluentProvider`.
- Ouranos theme created with Fluent UI's `createTheme` and design tokens. Do not adopt Fluent's default brand palette as the Ouranos brand.
- Tailwind CSS 4 retained for layout utilities only; avoid competing global resets and avoid styling Fluent internals.
- React Query/TanStack Query only where server-state caching, invalidation, and request lifecycle complexity justify it; do not introduce global state by default.
- React Hook Form/Zod only for complex forms; native constraints remain suitable for simple forms.
- Existing Worker remains the API/backend boundary. Extract and preserve current request/response contracts before migrating feature UI.
- SEO-critical routes require a rendering strategy (static prerender or SSR) before SPA cutover. Client-only routing is not sufficient as the final SEO plan.

## Migration sequence

1. **Foundation and inventory**
   - Record all public URLs, redirects, metadata, page scripts, CSS, and backend calls.
   - Add Fluent UI dependencies with a reproducible lockfile update.
   - Establish the React application, providers, theme, router, error boundaries, and route-level lazy loading without changing production routing.
2. **Shared shell**
   - Rebuild Header, Sidebar/Mega Menu, Footer, mobile navigation, and shared overlays in React.
   - Match the existing layout and interaction contract; do not redesign them during the framework migration.
3. **Content and brand pages**
   - Migrate home, discover, wheel collections, wheel trends, About, News, Contact, and legal pages.
4. **Commerce and customer journeys**
   - Migrate product detail, filters, enquiries, account, garage, and fitment pages while preserving API contracts.
5. **Engineering tools**
   - Migrate calculators, Vehicle Fitment Finder, configurator, Wheel Design Studio, and dealer workflows.
6. **PDS removal and cutover**
   - Remove PDS dependencies, Vite partial imports/plugins, PDS custom elements, runtime loaders, styles/assets, and PDS-specific tests.
   - Verify no PDS package or custom-element references remain in source or built assets.
   - Validate SEO, accessibility, responsive behavior, performance, and all route/API regressions before production approval.

## Required acceptance gates

- All existing public URLs resolve without unintended redirects or 404s.
- Header, Sidebar/Mega Menu, Footer, mobile navigation, and global overlays preserve current content and behavior.
- Page metadata, canonical URLs, structured data, sitemap, robots directives, and social metadata remain correct.
- Feature parity: forms, filters, calculators, fitment API calls, uploads, account flows, and enquiry submission.
- Responsive checks at 375, 768, 1024, 1440, and 1920 CSS pixels.
- Keyboard navigation, focus management, accessible names, contrast, and reduced-motion behavior.
- Unit tests, Playwright route smoke tests, TypeScript, lint, production build, and Wrangler dry-run pass.
- Preview deployment is verified before any production cutover.

## Dependency and tooling constraint

The repository's current CI installs dependencies with `npm install --legacy-peer-deps`. A valid implementation must update `package.json` and `package-lock.json` together and verify a clean reproducible install (prefer `npm ci`). Do not hand-edit or fabricate lockfile package metadata. The initial migration commit intentionally records the architecture and route inventory only; package installation and application code are the next implementation step once a real npm-capable repository workspace is available.

## Explicit non-goals

- No production deployment as part of this migration branch.
- No backend rewrite or database migration solely to support React.
- No unapproved visual redesign of the shared site shell.
- No deletion of existing pages before their replacement routes pass acceptance.


## Mandatory Fluent UI v9 design governance

OURANOS selected Fluent UI React Components v9 specifically for its native controls and design conventions. This is a mandatory implementation requirement: Fluent UI v9 is the authoritative component system for all migrated React pages, not merely a provider/theme dependency.

- Use native Fluent UI v9 components for standard controls and interaction patterns wherever available.
- Do not create parallel OURANOS primitives that duplicate Fluent buttons, fields, inputs, selects, checkboxes, radios, switches, dialogs, menus, tabs, tooltips, notifications, tables or other available controls.
- Follow Fluent UI component interaction contracts, keyboard behavior, focus management, accessibility semantics, supported sizes/appearances and state behavior.
- Use Fluent UI theme tokens and supported styling APIs (including Griffel/makeStyles). CSS is for page layout, responsive composition, imagery and bespoke non-control brand surfaces, not for imitating native controls.
- Preserve OURANOS brand identity through theme tokens, typography, imagery and layout while retaining Fluent UI's native component behavior.
- Complex domain interfaces (fitment finder, configurator, calculators) must compose Fluent UI native controls.
- PDS may remain on legacy pages during migration only. New React routes must not add PDS controls or wrappers. Remove PDS after route-level regression gates pass.

The detailed mandatory checklist and exception policy are maintained in [FLUENT-UI-V9-DESIGN-GOVERNANCE.md](./FLUENT-UI-V9-DESIGN-GOVERNANCE.md). A route is not accepted as migrated until it passes that checklist, accessibility and functional regression tests, and SEO/content verification.
