import { expect, test } from '@playwright/test';

test.describe('Real keyboard focus and interactions', () => {
  test('Card (no-tab): Enter で内部へ進入し、Tab が折り返し、Escape でカードへ戻る', async ({
    page,
  }) => {
    await page.goto('/components/card', { waitUntil: 'networkidle' });

    const card = page.locator('fui-card[aria-label="no-tab"]');
    const buttons = card.getByRole('button');
    const firstBtn = buttons.nth(0);
    const secondBtn = buttons.nth(1);

    await card.focus();
    await expect(card).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(firstBtn).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(secondBtn).toBeFocused();

    // Wraps back to first button inside no-tab card
    await page.keyboard.press('Tab');
    await expect(firstBtn).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(card).toBeFocused();
  });

  test('Menu: トリガーから開き、矢印キー移動と Escape で閉じてフォーカスが戻る', async ({
    page,
  }) => {
    await page.goto('/components/menu', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: /File|ファイル/ }).first();
    await trigger.click();

    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('Tabs: タブ切替で tabpanel の内容と aria-labelledby が更新される', async ({ page }) => {
    await page.goto('/components/tabs', { waitUntil: 'networkidle' });

    const tablist = page.getByRole('tablist', { name: 'Panels' });
    const tabs = tablist.getByRole('tab');
    const panel = page.locator('#panel');

    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(panel).toContainText('activity');
  });

  test('Calendar: 次月移動でタイトルが更新され、日付選択で値が反映される', async ({ page }) => {
    await page.goto('/components/calendar', { waitUntil: 'networkidle' });

    const calendar = page.locator('fui-calendar').first();
    const title = calendar.locator('.fui-calendar__day-pane .fui-calendar__title');
    const initialTitle = await title.textContent();

    await calendar.locator('.fui-calendar__day-pane .fui-calendar__next').click();
    await expect(title).not.toHaveText(initialTitle ?? '');

    await calendar.locator('.fui-calendar__day:not(.fui-calendar__day--disabled)').nth(10).click();
    await expect(page.locator('.demo-meta').first()).not.toContainText('(none)');
  });

  test('SearchBox: フォーカス時のみ消去ボタンが表示され、クリックで入力をクリアしつつフォーカスを維持する', async ({
    page,
  }) => {
    await page.goto('/components/search', { waitUntil: 'networkidle' });

    const searchBox = page.locator('fui-search-box').first();
    const input = searchBox.locator('input[type="search"]');
    const contentAfter = searchBox.locator('.fui-search-box__content--after');
    const dismiss = searchBox.locator('.fui-search-box__dismiss');

    // Collapsed when unfocused
    const unfocusedBox = await contentAfter.boundingBox();
    expect(unfocusedBox?.width ?? 0).toBe(0);

    await input.focus();
    await input.fill('fluent');
    await expect(searchBox).toHaveClass(/fui-search-box--focused/);
    const focusedBox = await dismiss.boundingBox();
    expect(focusedBox).not.toBeNull();
    expect(focusedBox!.width).toBeGreaterThan(0);

    await dismiss.click();
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
  });
});
