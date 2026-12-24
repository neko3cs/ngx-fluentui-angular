/** Options of the `ng-add` schematic. Keep in sync with `schema.json`. */
export interface Schema {
  project?: string;
  theme:
    | 'webLightTheme'
    | 'webDarkTheme'
    | 'teamsLightTheme'
    | 'teamsDarkTheme'
    | 'teamsHighContrastTheme';
  skipTheme: boolean;
}
