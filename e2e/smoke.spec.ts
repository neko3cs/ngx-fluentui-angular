import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/docs/quick-start',
  '/components/theme',
  '/components/button',
  '/components/dialog',
  '/components/drawer',
  '/components/popover',
  '/components/tooltip',
  '/components/dropdown',
  '/components/combobox',
  '/components/datepicker',
  '/components/calendar',
  '/components/card',
  '/components/menu',
  '/components/tabs',
  '/components/search',
  '/components/table',
  '/components/tree',
] as const;

test.describe('SSR hydration and route smoke', () => {
  test('主要ルートでコンソールエラー・未処理例外・ハイドレーションエラーが発生しない', async ({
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

    for (const route of ROUTES) {
      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), `HTTP status for ${route}`).toBeLessThan(400);
      await expect(page.locator('main')).toBeVisible();
    }

    expect(errors).toEqual([]);
  });
});
