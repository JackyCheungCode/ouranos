import { FluentProvider } from '@fluentui/react-components';
import type { PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ouranosTheme } from '../design-system/theme';

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <FluentProvider theme={ouranosTheme} style={{ minHeight: '100vh' }}>
      <BrowserRouter>{children}</BrowserRouter>
    </FluentProvider>
  );
}
