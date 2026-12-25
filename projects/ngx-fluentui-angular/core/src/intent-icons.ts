/** Meaning of a notification. */
export type FuiIntent = 'info' | 'success' | 'warning' | 'error';

/** 20x20 icon paths (fill rule `evenodd`) of the notification intents. @internal */
export const FUI_INTENT_ICON_PATHS: Record<FuiIntent, string> = {
  info: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9.25 9v5h1.5V9h-1.5ZM10 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  success:
    'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM13.6 7.4l-.9-.9L9 10.2 7.3 8.5l-.9.9L9 12l4.6-4.6Z',
  warning:
    'M8.68 2.79a1.5 1.5 0 0 1 2.64 0l6.5 12A1.5 1.5 0 0 1 16.5 17h-13a1.5 1.5 0 0 1-1.32-2.21l6.5-12ZM9.25 7v5h1.5V7h-1.5ZM10 15a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  error:
    'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9.25 6v5h1.5V6h-1.5ZM10 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
};
