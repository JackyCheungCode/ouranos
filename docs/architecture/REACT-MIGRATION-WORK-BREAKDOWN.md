# React Migration Work Breakdown and PDS Removal Audit

This document is the execution checklist for the migration plan. Checkboxes are intentionally open until the corresponding work has been implemented and verified in CI or in a browser.

## Workstream A — application foundation

- [ ] Add `@fluentui/react-components` v9 using npm in a real repository workspace.
- [ ] Commit the generated `package-lock.json` from npm; never synthesize it manually.
- [ ] Confirm peer dependency compatibility with React 19 and the current TypeScript/Vite versions.
- [ ] Create the single React entry and root `App`.
- [ ] Add `FluentProvider` with an Ouranos-owned theme created via `createTheme`.
- [ ] Add React Router route objects with lazy page imports.
- [ ] Add not-found, route error boundary, loading fallback, and accessible skip navigation.
- [ ] Define a typed API client that preserves current Worker endpoints, credentials, payloads, and error contracts.
- [ ] Establish page metadata handling and decide prerender/SSR for SEO-critical routes.
- [ ] Verify `npm ci`, typecheck, lint, unit tests, build, and Wrangler dry-run.

## Workstream B — shared shell

- [ ] Inventory current header states: desktop, tablet, mobile, scroll, overlay, menu-open, search-open.
- [ ] Inventory sidebar/mega-menu categories and nested navigation destinations.
- [ ] Inventory footer columns, legal links, social links, locale and contact details.
- [ ] Inventory AI Assistant entry points and overlay behavior.
- [ ] Rebuild the shell in React without changing its visual design or information architecture.
- [ ] Add screenshot comparisons at 375, 768, 1024, 1440, and 1920 CSS px.
- [ ] Add keyboard and screen-reader checks for navigation and dialogs.

## Workstream C — page migration

For each route, preserve title, description, canonical URL, structured data, social metadata, page content, links, images, forms, query parameters, and analytics behavior.

- [ ] Home
- [ ] About Ouranos
- [ ] Account
- [ ] Cast Wheel Collection
- [ ] Configure
- [ ] Contact
- [ ] Cookie Policy
- [ ] Customize
- [ ] Discover
- [ ] Engineering Tools
- [ ] Fitment Guide
- [ ] Forged Wheels
- [ ] Forged Wheels by Application
- [ ] Forged Wheels by Construction
- [ ] Forged Wheels by Style
- [ ] Forged Wheels Collection
- [ ] My Garage
- [ ] News & Updates
- [ ] Privacy Policy
- [ ] Privacy Request
- [ ] Technical Support
- [ ] Terms of Use
- [ ] Vehicle Fitment Finder
- [ ] Wheel Enquiry
- [ ] Wheel Offset Calculator
- [ ] Wheel Product
- [ ] Wheel & Tire Fitment Calculator
- [ ] Wheel Trends index
- [ ] Wheel Trends — Audi RS
- [ ] Wheel Trends — BMW X5/X6 M
- [ ] Wheel Trends — Chevrolet Corvette
- [ ] Wheel Trends — Ford Mustang
- [ ] Wheel Trends — Mercedes-AMG
- [ ] Wheel Trends — Porsche 911
- [ ] Wheel Trends — Porsche Cayenne/Macan
- [ ] Wheel Trends — Tesla Model 3/Model Y
- [ ] Wheel Trends — Toyota GR Supra

The separate `/admin-panel/` application is also in the React migration scope and needs its own authenticated layout and route inventory.

## Workstream D — PDS removal audit

Known repository coupling points identified during the initial audit:

1. `package.json`: `@porsche-design-system/components-react` and `@porsche-design-system/components-js` are direct dependencies.
2. `src/app/providers.tsx`: imports and renders `PorscheDesignSystemProvider`.
3. `vite.config.ts`: imports PDS partial helpers from both React and JS packages; injects fonts, icons, component chunks and meta/icon links.
4. `vite.config.ts`: shared layout transform reads HTML partials and inlines shared header and AI Assistant controllers. This transform must be replaced with React shell composition, not merely stripped of PDS imports.
5. `index.html`: current homepage contains PDS custom elements such as `p-heading`, `p-text`, and `p-icon`.
6. Shared layout partials under `src/components/layout/` contain PDS custom elements and need React equivalents.
7. Existing page scripts can inspect or create PDS elements (the Vehicle Fitment Finder is one confirmed example using `p-select` and `p-select-option`).
8. Admin panel is a separate HTML application and must be included in the PDS audit.
9. Existing Playwright checks assert PDS hydration and must be replaced by user-visible behavior and accessibility assertions.

Final removal is blocked until the full source scan and built-asset scan return zero PDS package imports, PDS custom-element tags, PDS loader/partial injections, and PDS-specific CSS or assets.

## Workstream E — business regression coverage

- [ ] Product catalogue retrieval, search, filters, sorting, pagination.
- [ ] Product detail and enquiry submission.
- [ ] Vehicle Fitment Finder make/model/year/generation/modification flow and Wheel Size API error handling.
- [ ] Fitment and offset calculators: compare known input/output fixtures.
- [ ] Wheel & Tire Fitment Calculator: compare known input/output fixtures.
- [ ] My Garage persistence and account flows.
- [ ] Wheel Design Studio interactions and export behavior.
- [ ] Image upload and R2 storage behavior.
- [ ] Admin authentication and access control.
- [ ] Dealer workflows and permissions.
- [ ] AI Assistant entry points and backend calls.

## Release gates

A route is not considered migrated because it renders. It is complete only when its URL, metadata, content, interactions, responsive layout, keyboard behavior, API calls, and automated tests pass. Production cutover requires a separate explicit authorization.
