'use client';

import * as React from 'react';

import {
  createDOMRenderer,
  FluentProvider,
  RendererProvider,
  renderToStyleElements,
  SSRProvider,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components';
import { useServerInsertedHTML } from 'next/navigation';

import { ToastProvider } from './toast-provider';

export function Providers({
  children,
  initialTheme,
}: Readonly<{
  children: React.ReactNode;
  initialTheme: 'light' | 'dark' | 'system';
}>) {
  const [renderer] = React.useState(() => createDOMRenderer());

  const [theme, setTheme] = React.useState(
    initialTheme === 'light' ? webLightTheme : webDarkTheme,
  );
  const didRenderRef = React.useRef(false);

  const applyTheme = React.useCallback((theme: 'light' | 'dark' | 'system') => {
    switch (theme) {
      case 'light':
        setTheme(webLightTheme);
        return;

      case 'dark':
        setTheme(webDarkTheme);
        return;

      default:
        if (typeof window !== 'undefined') {
          const isDark = window.matchMedia(
            '(prefers-color-scheme: dark)',
          ).matches;

          setTheme(isDark ? webDarkTheme : webLightTheme);
        }
    }
  }, []);

  useServerInsertedHTML(() => {
    if (didRenderRef.current) return;
    didRenderRef.current = true;
    return renderToStyleElements(renderer);
  });

  React.useLayoutEffect(() => {
    applyTheme(initialTheme);

    if (initialTheme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const listener = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? webDarkTheme : webLightTheme);
    };

    media.addEventListener('change', listener);

    return () => {
      media.removeEventListener('change', listener);
    };
  }, [applyTheme, initialTheme]);

  return (
    <RendererProvider renderer={renderer}>
      <SSRProvider>
        <FluentProvider theme={theme}>
          <ToastProvider> {children} </ToastProvider>
        </FluentProvider>
      </SSRProvider>
    </RendererProvider>
  );
}
