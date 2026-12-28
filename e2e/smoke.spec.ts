import { expect, test } from '@playwright/test';

const ROUTE_GROUPS: Record<string, readonly string[]> = {
  'Home & Docs & Core UI': [
    '/',
    '/docs/quick-start',
    '/docs/theming',
    '/docs/signal-forms',
    '/docs/accessibility',
    '/components/theme',
    '/components/button',
    '/components/field',
    '/components/input',
    '/components/checkbox',
    '/components/dropdown',
    '/components/label',
    '/components/text',
    '/components/divider',
    '/components/link',
  ],
  'Forms & Pickers': [
    '/components/textarea',
    '/components/switch',
    '/components/radio',
    '/components/slider',
    '/components/spinbutton',
    '/components/select',
    '/components/combobox',
    '/components/calendar',
    '/components/datepicker',
    '/components/timepicker',
    '/components/search',
    '/components/infolabel',
    '/components/rating',
    '/components/color-picker',
    '/components/swatch-picker',
  ],
  'Display & Surfaces': [
    '/components/tag-picker',
    '/components/badge',
    '/components/avatar',
    '/components/persona',
    '/components/image',
    '/components/card',
    '/components/spinner',
    '/components/progress',
    '/components/skeleton',
    '/components/tags',
    '/components/accordion',
    '/components/carousel',
    '/components/message-bar',
    '/components/toast',
  ],
  'Overlays, Navigation & Data': [
    '/components/tooltip',
    '/components/popover',
    '/components/dialog',
    '/components/drawer',
    '/components/teaching-popover',
    '/components/breadcrumb',
    '/components/tabs',
    '/components/menu',
    '/components/nav',
    '/components/toolbar',
    '/components/overflow',
    '/components/table',
    '/components/tree',
    '/components/list',
  ],
};

test.describe('SSR hydration and all-routes smoke (58 routes)', () => {
  for (const [group, routes] of Object.entries(ROUTE_GROUPS)) {
    test(`${group}: コンソールエラー・未処理例外・ハイドレーションエラーが発生しない`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(`console.error (${page.url()}): ${msg.text()}`);
        }
      });
      page.on('pageerror', (err) => {
        errors.push(`pageerror (${page.url()}): ${err.message}`);
      });

      for (const route of routes) {
        const response = await page.goto(route, { waitUntil: 'networkidle' });
        expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(400);
        await expect(page.locator('main')).toBeVisible();
      }

      expect(errors).toEqual([]);
    });
  }
});
