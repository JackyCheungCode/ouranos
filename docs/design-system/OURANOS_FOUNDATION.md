# OURANOS design foundation

OURANOS uses Porsche Design System v4.11.0 as its only UI design system. The foundation in
`src/design-system/ouranos-foundation.css` provides semantic aliases for product-specific
layout and brand requirements; it does not replace PDS primitives or component styling.

## Foundations

- **PDS components:** use native PDS Web Components for buttons, text inputs, number inputs,
  email/telephone inputs, selects, textareas, notifications, dialogs, navigation and feedback.
- **Colors:** use PDS theme variables through the `--ouranos-*` semantic aliases. Do not add
  one-off HEX colors for standard text, surfaces, borders or status states.
- **Radius:** use the shared radius scale aligned with PDS v4 tokens: 2, 4, 6, 8, 12, 16,
  24 and 32px. Interactive controls use the control radius; tile-like surfaces use the
  container radius. Hero photography remains edge-to-edge.
- **Typography:** use PDS Display, Heading and Text components for editorial hierarchy.
  Use PDS typography utilities/tokens for custom text; avoid arbitrary font families.
- **Layout:** use PDS Grid utilities and the shared `.ouranos-container` and
  `.ouranos-section` composition helpers. Keep content widths consistent and prevent
  nested layouts from exceeding their parent.
- **Responsive behavior:** verify 375px, 768px, 1024px, 1440px and 1920px. Avoid horizontal
  page overflow; data tables may use a local horizontal scroll container.
- **Themes:** public content defaults to `.scheme-light`. The Wheel Design Studio scopes
  `.scheme-dark` to its workspace. Shared Header controls remain white, but Header code
  must never mutate the page's theme.
- **Motion and focus:** honor `prefers-reduced-motion`, provide visible keyboard focus,
  and keep all controls operable without a pointer.

## Approved composed patterns

- Product cards may use custom semantic HTML for the product-specific content model, but
  actions and form controls must be PDS components and spacing/colour/radius must use
  shared tokens.
- A 3D canvas, wheel preview, image dropzone and native file picker may remain custom where
  PDS has no equivalent. Their surrounding controls, labels and feedback must use PDS.
- Native hidden inputs are permitted for file upload, form compatibility and anti-spam
  honeypots. Visible text/number/email/telephone/select/textarea controls must use PDS.
- The Admin Panel is a PDS administration surface and intentionally does not use the public
  marketing Header/Footer.

## Release acceptance

1. PDS components and styles load on every route.
2. Shared Header and Footer appear once on every public route.
3. Page theme remains scoped to its page or workspace.
4. No horizontal overflow at 375, 768 or 1440px.
5. All visible form controls use PDS components unless an exception above applies.
6. Keyboard focus, reduced motion, disabled, pending, error and success states are visible.
7. Main images have meaningful alt text or are explicitly decorative; image failure has a
   fallback where the image is essential.
8. Product lists, product details, vehicle fitment, enquiry and admin workflows still work.
9. Lint, formatting, unit tests, typecheck, build, Playwright and Wrangler dry run pass.
