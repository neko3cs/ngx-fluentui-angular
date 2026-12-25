import { signal } from '@angular/core';

/** Theme selected in the Storybook toolbar. */
export const comparisonTheme = signal<'light' | 'dark'>('light');

/** Text direction selected in the Storybook toolbar. */
export const comparisonDir = signal<'ltr' | 'rtl'>('ltr');
