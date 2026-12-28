import { expect, test, type Locator, type Page } from '@playwright/test';

async function expectWithinViewport(page: Page, locator: Locator): Promise<void> {
  const viewport = page.viewportSize()!;
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(0);
  expect(box!.height).toBeGreaterThan(0);
  expect(box!.x).toBeGreaterThanOrEqual(-1);
  expect(box!.y).toBeGreaterThanOrEqual(-1);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
}

test.describe('Overlays geometry and dismissal', () => {
  test('Dialog: モーダルがビューポート内に表示され、Escape で閉じてフォーカスが戻る', async ({
    page,
  }) => {
    await page.goto('/components/dialog', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: 'modal', exact: true });
    await trigger.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expectWithinViewport(page, dialog);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('Drawer: オーバーレイドロワーと mountNode パネル内ドロワーが正しく配置される', async ({
    page,
  }) => {
    await page.goto('/components/drawer', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: 'start, small', exact: true });
    await trigger.click();

    const drawer = page.getByRole('dialog', { name: 'start' });
    await expect(drawer).toBeVisible();
    const box = await drawer.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeLessThanOrEqual(1);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();

    // mountNode panel drawer stays contained within its panel
    const panelTrigger = page.getByRole('button', { name: /Open in the panel|パネル内で開く/ });
    const panel = panelTrigger.locator('xpath=ancestor::div[1]');
    const panelBox = await panel.boundingBox();
    expect(panelBox).not.toBeNull();

    await panelTrigger.click();
    const panelDrawer = panel.locator('.fui-drawer--overlay:not(.fui-drawer--closed)');
    await expect(panelDrawer).toBeVisible();
    await expect
      .poll(async () => {
        const drawerBox = await panelDrawer.boundingBox();
        return (
          drawerBox !== null &&
          drawerBox.x >= panelBox!.x - 1 &&
          drawerBox.x + drawerBox.width <= panelBox!.x + panelBox!.width + 2
        );
      })
      .toBe(true);
  });

  test('Popover: サーフェスがビューポート内に表示され、外側クリックで閉じる', async ({ page }) => {
    await page.goto('/components/popover', { waitUntil: 'networkidle' });

    const trigger = page.locator('fui-popover button[fuiPopoverTrigger]').first();
    await trigger.click();

    const surface = page.locator('.fui-popover-surface');
    await expect(surface).toBeVisible();
    await expectWithinViewport(page, surface);

    await page.mouse.click(5, 5);
    await expect(surface).toBeHidden();
  });

  test('Tooltip: ホバーで表示され、Escape で非表示になる', async ({ page }) => {
    await page.goto('/components/tooltip', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: 'normal', exact: true });
    await trigger.hover();

    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeVisible();
    await expectWithinViewport(page, tooltip);

    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
  });

  test('Dropdown & Combobox: ポップアップがビューポート内に収まり選択できる', async ({ page }) => {
    await page.goto('/components/dropdown', { waitUntil: 'networkidle' });

    const dropdown = page.getByRole('combobox', { name: 'Outline' });
    await dropdown.click();

    const listbox = page.locator('.cdk-overlay-container [role="listbox"]');
    await expect(listbox).toBeVisible();
    await expectWithinViewport(page, listbox);

    await listbox.getByRole('option').first().click();
    await expect(listbox).toBeHidden();

    await page.goto('/components/combobox', { waitUntil: 'networkidle' });

    const combobox = page.getByRole('combobox', { name: 'Filter' });
    await combobox.fill('an');

    const filteredListbox = page.locator('.cdk-overlay-container [role="listbox"]');
    await expect(filteredListbox).toBeVisible();
    await expectWithinViewport(page, filteredListbox);
    await expect(filteredListbox.getByRole('option', { name: 'Banana' })).toBeVisible();

    await page.keyboard.press('Enter');
    await expect(filteredListbox).toBeHidden();
    await expect(combobox).toHaveValue('Banana');
  });

  test('DatePicker: カレンダーポップアップが開き、日付選択で閉じる', async ({ page }) => {
    await page.goto('/components/datepicker', { waitUntil: 'networkidle' });

    const input = page.getByRole('combobox', { name: 'Basic' });
    await input.click();

    const popup = page.locator('.fui-datepicker__popup');
    await expect(popup).toBeVisible();
    await expectWithinViewport(page, popup);

    await popup.locator('.fui-calendar__day:not(.fui-calendar__day--disabled)').first().click();
    await expect(popup).toBeHidden();
    await expect(input).not.toHaveValue('');
  });
});
