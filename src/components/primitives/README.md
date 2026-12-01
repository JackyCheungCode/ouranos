# OURANOS Primitives

This folder contains project-owned, accessible, low-level UI primitives.

## Rules

- Prefer Radix UI for interaction behavior (dialog, popover, dropdown, tabs, select, tooltip).
- Prefer Tailwind CSS 4 utilities for local layout and styling.
- Consume OURANOS semantic tokens; do not hard-code brand colors in components.
- Keep primitives unopinionated about page layout and business logic.
- Expose typed props and forward refs where the underlying primitive supports them.
- Preserve keyboard support, focus management, reduced motion and accessible naming.
- Do not introduce a second visual system or alter the existing shared site chrome here.

Radix package dependencies and lockfile entries must be added together in the implementation environment before shipping components that import them.
