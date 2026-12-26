import {
  FluentProvider,
  teamsDarkTheme,
  teamsHighContrastTheme,
  teamsLightTheme,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components';
import type { ReactNode } from 'react';
import type { StoryThemeKey } from './comparison-settings';

const REACT_THEMES = {
  webLight: webLightTheme,
  webDark: webDarkTheme,
  teamsLight: teamsLightTheme,
  teamsDark: teamsDarkTheme,
  teamsHighContrast: teamsHighContrastTheme,
} as const;

interface ReactSurfaceProps {
  theme: StoryThemeKey;
  dir: 'ltr' | 'rtl';
  children: ReactNode;
}

/** React counterpart of the `<fui-fluent-provider>` in `comparison.html`. */
export function ReactSurface({ theme, dir, children }: ReactSurfaceProps) {
  return (
    // A `className` here would also be applied to the portals of popups and shift their position.
    <FluentProvider theme={REACT_THEMES[theme]} dir={dir}>
      <div className="sb-comparison__content">{children}</div>
    </FluentProvider>
  );
}
