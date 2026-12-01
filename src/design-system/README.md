# OURANOS Brand Design System

## Runtime and ownership

- React 19 + Vite 8 remains the application runtime.
- Tailwind CSS 4 is compiled by Vite at build time; Workers serves the resulting static assets.
- OURANOS owns semantic brand tokens and composition components.
- Radix UI is the planned interaction primitive layer for new React UI. It must not replace or restyle the existing global HTML header, footer, sidebar, or legacy page templates without a separately approved migration.
- Porsche Design System is currently installed and used by existing React surfaces. During the migration, keep existing PDS consumers working; do not globally remove PDS imports or tokens.

## Layering

1. Brand tokens: `src/design-system/tokens/brand.ts` and `ouranos-foundation.css`.
2. Styling: Tailwind utility classes plus semantic OURANOS CSS variables.
3. Interaction primitives: Radix UI, introduced incrementally for new React components.
4. OURANOS components: project-owned, accessible, responsive components that express the brand.
5. Pages: compose components; avoid page-specific copies of shared UI.

## Visual direction

- Motorsport engineering, precision, restraint and high material quality.
- Core palette: near-black ink, graphite, cool silver and porcelain.
- Performance red is an accent for high-value actions and state, not a dominant page background.
- Prefer sharp geometry, restrained radii, strong typography hierarchy and deliberate whitespace.
- Product photography and wheel imagery remain the primary visual focus.

## Responsive and accessibility requirements

- Design and verify at 320px, 390px, 768px, 1024px, 1440px and wide desktop.
- Support keyboard navigation, visible focus, reduced motion, semantic landmarks and accessible names.
- Dialogs and menus must use Radix focus management and dismissal behavior rather than custom ad-hoc overlays.
- Avoid hover-only interactions; provide touch and keyboard equivalents.

## Migration rules

- Do not modify the shared global Header, Footer or Sidebar as part of component-library adoption.
- Do not mass-rewrite existing HTML pages. Introduce and validate React components in isolated surfaces first.
- Keep Porsche Design System dependencies until all existing consumers have been inventoried and migrated.
- Run typecheck, lint, unit tests, Playwright and Worker deploy dry-run before preview deployment.
- Preview first; production requires explicit approval.
