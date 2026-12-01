/**
 * OURANOS brand tokens.
 *
 * Keep these values semantic and brand-owned. Components should consume
 * semantic tokens rather than hard-coded palette values.
 */
export const ouranosBrand = {
  color: {
    ink: '#090b0d',
    graphite: '#171a1d',
    steel: '#737a80',
    silver: '#c7cbd0',
    porcelain: '#f5f6f6',
    paper: '#ffffff',
    accent: '#b51624',
    accentHover: '#94111d',
    success: '#176b45',
    danger: '#c40000',
  },
  typography: {
    display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif',
    body: '"Helvetica Neue", Arial, sans-serif',
    mono: '"SFMono-Regular", Consolas, "Liberation Mono", monospace',
  },
  radius: {
    none: '0',
    control: '2px',
    surface: '4px',
    pill: '999px',
  },
  layout: {
    contentMax: '1320px',
    gutter: 'clamp(16px, 3vw, 48px)',
    sectionSpace: 'clamp(64px, 7vw, 112px)',
    headerHeight: '80px',
    mobileHeaderHeight: '72px',
  },
} as const;

export type OuranosBrandTokens = typeof ouranosBrand;
