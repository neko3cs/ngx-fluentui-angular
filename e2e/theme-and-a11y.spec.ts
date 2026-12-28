import { expect, test } from '@playwright/test';

test.describe('Theme, RTL, and High Contrast', () => {
  test('ヘッダーのテーマ切替で Light と Dark の背景トークンが切り替わる', async ({ page }) => {
    await page.goto('/components/button', { waitUntil: 'networkidle' });

    const themeGroup = page.getByRole('group', { name: 'Theme' });
    const lightBtn = themeGroup.getByRole('button', { name: /Light/i });
    const darkBtn = themeGroup.getByRole('button', { name: /Dark/i });

    await lightBtn.click();
    const lightBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--colorNeutralBackground1')
        .trim(),
    );

    await darkBtn.click();
    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--colorNeutralBackground1')
        .trim(),
    );

    expect(lightBg).toBeTruthy();
    expect(darkBg).toBeTruthy();
    expect(darkBg).not.toBe(lightBg);
  });

  test('サブツリーの Dark + RTL スコープがオーバーレイへ伝播する', async ({ page }) => {
    await page.goto('/components/dialog', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: /Dark, RTL|ダーク、RTL/ });
    await trigger.click();

    const dialog = page.getByRole('dialog', { name: /Dark, RTL|ダーク、RTL/ });
    await expect(dialog).toBeVisible();
    const pane = dialog.locator('xpath=ancestor::div[contains(@class, "cdk-overlay-pane")]');
    await expect(pane).toHaveAttribute('dir', 'rtl');
    await expect(pane).toHaveAttribute('data-fui-theme-scope', /.+/);
  });

  test('forced-colors (High Contrast Mode) 下で主要画面がエラーなく描画される', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.emulateMedia({ forcedColors: 'active' });

    for (const route of ['/components/button', '/components/card', '/components/calendar']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await expect(page.locator('main')).toBeVisible();
    }

    expect(errors).toEqual([]);
  });
});
