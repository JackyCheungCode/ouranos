# OURANOS Fluent UI React Components v9 — Design Governance

## Status
Mandatory engineering and design standard for the React migration. This policy supersedes any migration notes that imply Fluent UI may be used only as a theme/provider or optional component source.

## Product decision
OURANOS adopts Fluent UI React Components v9 because its native controls and interaction/design system are a core product requirement. Fluent UI v9 is the default and authoritative component system for all migrated React interfaces.

## Non-negotiable requirements

1. **Native-first components.** Use the corresponding Fluent UI v9 component whenever the library provides the required control or interaction pattern. This includes (where applicable) Button, CompoundButton, Input, Textarea, Select, Combobox, Checkbox, RadioGroup/Radio, Switch, Slider, SpinButton, Dialog, Drawer, Menu, MenuButton, TabList/Tab, Tooltip, Popover, MessageBar, Badge, Card, Field, Table, Breadcrumb, Link, ProgressBar, Spinner and other supported v9 components.
2. **No parallel primitive system.** Do not build OURANOS-branded replacements for standard buttons, inputs, selects, checkboxes, radios, switches, dialogs, menus, tabs, tooltips, notifications or tables when Fluent UI provides the native component.
3. **Use Fluent interaction contracts.** Preserve component semantics, supported appearances/sizes, keyboard interaction, focus management, disabled/loading states, validation, accessible naming and ARIA behavior. Do not recreate these behaviors with ad-hoc DOM handlers.
4. **Tokens and theme.** Use Fluent UI v9 theme tokens and component styling APIs. OURANOS may define brand palettes and semantic theme overrides, but must not bypass the design-token system with scattered hard-coded colors, radii, typography or state styles.
5. **CSS boundary.** CSS is for page composition, responsive layout, media, and genuinely brand-specific surfaces. Do not use CSS to imitate Fluent controls or override internal component structure/selectors. Prefer makeStyles, Griffel and supported component props.
6. **Brand expression.** Preserve OURANOS brand identity through the Fluent theme, typography, content, imagery, layout, and bespoke non-control presentation. Do not alter Fluent UI's native interaction model to mimic legacy PDS behavior.
7. **Business components compose primitives.** Vehicle fitment selectors, wheel configurators, calculators, filters and enquiry forms may be custom business compositions, but their standard controls must be Fluent UI v9 components.
8. **PDS retirement.** During migration PDS may coexist only on not-yet-migrated legacy pages. New React pages must not introduce new PDS dependencies, custom elements or PDS control wrappers. PDS is removed after all routes pass regression gates.

## Component selection rule
Before implementing a control, check the Fluent UI v9 component catalogue and select the native component or supported composition. If there is no suitable native component, document the gap and justify a custom implementation before introducing it. Do not silently substitute a home-grown control.

## Review checklist (required per migrated route)
- [ ] Every standard control uses Fluent UI v9 native components.
- [ ] No custom control duplicates a Fluent UI component.
- [ ] Keyboard navigation and visible focus are preserved.
- [ ] Accessible names, roles, descriptions and validation are present.
- [ ] Loading, disabled, error, selected and empty states are covered where relevant.
- [ ] Component appearances and sizes follow Fluent UI v9 supported APIs.
- [ ] Styling uses Fluent theme tokens / Griffel; no brittle internal selectors.
- [ ] Responsive layout works without changing component interaction contracts.
- [ ] No new PDS web components or imports are introduced.

## Acceptance gates
A route is not considered migrated merely because it renders in React. It must pass the checklist above, functional regression tests, accessibility checks, and SEO/content verification. Any exception to native-first control usage must be explicitly documented with the missing Fluent capability and rationale.
