import type { FuiOverflowDirection } from '@neko3cs/ngx-fluentui-angular/overflow';

export const OVERFLOW_DIRECTIONS: readonly FuiOverflowDirection[] = ['end', 'start'];

export const OVERFLOW_DEMO_ITEMS = [
  { id: '1', label: 'Item 1', priority: 2 },
  { id: '2', label: 'Item 2', priority: 1 },
  { id: '3', label: 'Item 3', priority: 0 },
  { id: '4', label: 'Item 4', priority: 0 },
  { id: '5', label: 'Item 5', priority: 3 },
  { id: '6', label: 'Item 6', priority: -1 },
] as const;
