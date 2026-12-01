# Shared Layout React Migration Audit

## Scope and source of truth

Audited on the React/Fluent migration branch against these existing files:

- `src/components/layout/header.html`
- `src/components/layout/header-overlay.html`
- `src/components/layout/sidebar.html`
- `src/components/layout/footer.html`
- `src/components/layout/topbar.html`
- `src/components/layout/header.js`
- `src/components/layout/header.css`
- `vite.config.ts`
- root `index.html`

The public site currently receives shared markup through the `sharedLayoutPartials()` Vite HTML transform. It reads the shared header, sidebar and footer fragments, inserts the overlay header into the `OURANOS:HEADER` marker (or body fallback), inlines the header controller and CSS, and injects banner media. This remains the current production rendering path. Do not remove or bypass it until each React replacement is mounted and verified route by route.

## Existing shared layout inventory

### Header

The current overlay header consists of:

- Left: menu trigger, which opens the navigation drilldown.
- Centre: OURANOS wordmark link to `/`.
- Right: AI Assistant trigger and Account trigger.
- Overlay presentation: absolute positioning over the hero, transparent background, white foreground, gradient overlay.
- Responsive wordmark sizing at the 600px breakpoint.
- Shared AI assistant dialog markup currently lives in `header.html` and has a separate controller in `src/components/ai-assistant.js`.

The alternate `topbar.html` is a distinct header variant with utility eyebrow, AI, Search, Account, Menu and primary navigation. Do not assume it is used on all routes; verify route usage before consolidating or deleting it.

### Sidebar / navigation

The current sidebar is a PDS `p-drilldown` with five top-level sections:

1. Forged Collection
2. Ouranos Wheels
3. Ouranos Recommendations
4. Engineering Tools
5. About Ouranos

It contains image-led recommendation cards, grouped navigation, route links and utility/account links. Its content includes the existing wheel collection, vehicle recommendations, Engineering Tools, About Ouranos, News & Updates, Contact Us, My Vehicles and Account destinations. Preserve the exact link destinations, labels, image URLs, grouping, ordering and responsive card behavior during migration.

Current PDS-specific behavior in `header.js`:

- Menu click dispatches `ouranos:ai-close`, then sets `navDrilldown.open = true`.
- Drilldown `dismiss` closes it.
- Drilldown `update` synchronizes `activeIdentifier`.
- Account click navigates to `/account/`.
- A category-tabs update handler exists when `#ouranos-category-tabs` is present.
- Reduced-motion preference pauses autoplay videos and removes autoplay.

React replacement must use Fluent UI v9 native navigation primitives/compositions (for example Drawer plus Accordion/Menu patterns where they match the existing interaction), with explicit state, accessible labels, focus behavior, Escape dismissal and keyboard navigation. Do not recreate a custom drilldown widget if Fluent UI provides the required primitives.

### Footer

The current footer has three navigation columns:

- OURANOS: About Ouranos, Discover Wheels, Forged Wheels, Cast Wheels.
- Products & Services: Wheel Design Studio, Wheel Fitment Guide, Technical Support, Contact Us.
- Legal: Terms of Use, Privacy Policy, Cookie Policy, Data Privacy Request.

It ends with the OURANOS home link and copyright line. Desktop uses three columns; tablet/mobile collapses to two and then one column. The React implementation uses Fluent UI `Text` and `Link` components for semantic text/navigation, with layout-only CSS/Griffel.

## React component mapping

| Existing region | React target | Fluent UI v9 primitives |
|---|---|---|
| Overlay header | `SiteHeader` | Button, Tooltip as needed; native anchor for home brand |
| Menu trigger | `NavigationDrawer` trigger | Button |
| Drilldown shell | `NavigationDrawer` | Drawer / DrawerBody / DrawerHeader / OverlayDrawer (select supported v9 API after implementation check) |
| Top-level navigation groups | `NavigationSections` | Accordion / AccordionItem / AccordionHeader / AccordionPanel |
| Image recommendation cards | `NavigationCardGrid` | Card composition with semantic anchors; native image elements |
| AI assistant panel | `AssistantDrawer` | Drawer / Button / Textarea / Field |
| Account action | header action | Button; preserve navigation to `/account/` |
| Footer columns | `SiteFooter` | Text, Link |
| Footer navigation | semantic nav/list | Fluent Link within native list markup |

## Migration sequence and safety gates

1. Establish a React Footer component and verify its native Fluent UI components and responsive layout without changing the legacy route rendering.
2. Implement the navigation drawer and menu content from the exact audited sidebar source. Preserve every card and route, then validate keyboard/focus/Escape behavior and mobile/desktop layout.
3. Implement the header and connect menu, AI assistant and account actions. Keep AI assistant API/controller behavior intact until it is migrated independently.
4. Switch shared layout injection to React only after route-specific mount points exist and the React output has passed visual and functional comparisons.
5. Remove legacy partial injection and PDS layout controls only after all public routes use the React layout and route regression tests pass.

## Known blockers / not yet verified

- The root home `index.html` currently contains no `id="root"`; the existing root is HTML-first and SEO metadata is authored in the HTML head.
- `src/main.tsx` currently throws if no root element exists, so it must not be injected into the root home page until the React mount point is intentionally added.
- Shared layout React components are not yet mounted on public routes.
- Header AI panel behavior, analytics, any downstream CSS selectors and all PDS drilldown interaction details require additional regression mapping before the old controller is removed.
- The `topbar.html` variant's active route set is not established by this audit.
- This document is an implementation mapping, not a claim that Header, Sidebar or Footer have already been replaced.
