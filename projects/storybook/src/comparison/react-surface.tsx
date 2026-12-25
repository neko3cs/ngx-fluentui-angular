import { FluentProvider, webDarkTheme, webLightTheme } from '@fluentui/react-components';
import type { ReactNode } from 'react';

interface ReactSurfaceProps {
  theme: 'light' | 'dark';
  dir: 'ltr' | 'rtl';
  children: ReactNode;
}

/** React counterpart of the `<fui-fluent-provider>` in `comparison.html`. */
export function ReactSurface({ theme, dir, children }: ReactSurfaceProps) {
  return (
    // A `className` here would also be applied to the portals of popups and shift their position.
    <FluentProvider theme={theme === 'dark' ? webDarkTheme : webLightTheme} dir={dir}>
      <div className="sb-comparison__content">{children}</div>
    </FluentProvider>
  );
}
