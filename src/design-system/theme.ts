import { createLightTheme, type Theme } from '@fluentui/react-components';

const ouranosBrand = {
  10: '#08090a',
  20: '#111315',
  30: '#1a1d20',
  40: '#24282b',
  50: '#30363a',
  60: '#3d4449',
  70: '#4b5359',
  80: '#5b646b',
  90: '#6d777f',
  100: '#818c94',
  110: '#98a2a9',
  120: '#afb8be',
  130: '#c5ccd1',
  140: '#d8dde0',
  150: '#e8ebed',
  160: '#f5f6f7',
} as const;

const baseTheme = createLightTheme(ouranosBrand);

export const ouranosTheme: Theme = {
  ...baseTheme,
  fontFamilyBase: '"Inter", "Helvetica Neue", Arial, sans-serif',
  fontFamilyNumeric: '"Inter", "Helvetica Neue", Arial, sans-serif',
  borderRadiusNone: '0',
  borderRadiusSmall: '2px',
  borderRadiusMedium: '2px',
  borderRadiusLarge: '3px',
  borderRadiusXLarge: '4px',
  borderRadiusCircular: '9999px',
  colorNeutralBackground1: '#ffffff',
  colorNeutralBackground2: '#f5f6f6',
  colorNeutralBackground3: '#eceeef',
  colorNeutralForeground1: '#111315',
  colorNeutralForeground2: '#50575c',
  colorNeutralStroke1: '#d8dde0',
  colorNeutralStroke2: '#e8ebed',
  colorBrandBackground: '#111315',
  colorBrandBackgroundHover: '#30363a',
  colorBrandBackgroundPressed: '#08090a',
  colorBrandForeground1: '#111315',
  colorBrandForeground2: '#30363a',
  colorBrandStroke1: '#111315',
};
