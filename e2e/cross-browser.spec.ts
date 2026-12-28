import { expect, test } from '@playwright/test';

test.describe('Cross-browser Popover API, stacking, focus, and CSS', () => {
  test('Dropdown & Combobox (inlinePopup): ポップアップがホスト内に描画され選択できる', async ({
    page,
  }) => {
    await page.goto('/components/dropdown', { waitUntil: 'networkidle' });

    const dropdown = page.getByRole('combobox', { name: 'Inline popup' });
    const dropdownHost = dropdown.locator('xpath=ancestor::fui-dropdown[1]');
    await dropdown.click();

    const dropdownListbox = dropdownHost.locator('[role="listbox"]');
    await expect(dropdownListbox).toBeVisible();
    await dropdownListbox.getByRole('option').first().click();
    await expect(dropdownListbox).toBeHidden();

    await page.goto('/components/combobox', { waitUntil: 'networkidle' });

    const combobox = page.getByRole('combobox', { name: 'Inline popup' });
    const comboboxHost = combobox.locator('xpath=ancestor::fui-combobox[1]');
    await combobox.click();

    const comboboxListbox = comboboxHost.locator('[role="listbox"]');
    await expect(comboboxListbox).toBeVisible();
    await comboboxListbox.getByRole('option').first().click();
    await expect(comboboxListbox).toBeHidden();
  });

  test('Popover & Menu (inline): トリガーと同じ DOM ツリー内に描画され、Escape で閉じる', async ({
    page,
  }) => {
    await page.goto('/components/popover', { waitUntil: 'networkidle' });

    const popoverTrigger = page.getByRole('button', { name: 'inline', exact: true });
    const popoverHost = popoverTrigger.locator('xpath=ancestor::fui-popover[1]');
    await popoverTrigger.click();

    const surface = popoverHost.locator('.fui-popover-surface');
    await expect(surface).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(surface).toBeHidden();

    await page.goto('/components/menu', { waitUntil: 'networkidle' });

    const menuTrigger = page.getByRole('button', { name: /Settings|設定/ });
    const menuHost = menuTrigger.locator('xpath=ancestor::fui-menu[1]');
    await menuTrigger.click();

    const menu = menuHost.getByRole('menu');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(menuTrigger).toBeFocused();
  });

  test('Dialog: ネストしたダイアログと内部の Dropdown が正しい重ね合わせ順で開閉する', async ({
    page,
  }) => {
    await page.goto('/components/dialog', { waitUntil: 'networkidle' });

    const nestedTrigger = page.getByRole('button', { name: /Nested|ネスト/ });
    await nestedTrigger.click();

    const outerDialog = page.getByRole('dialog', { name: /Outer|外側のダイアログ/ });
    await expect(outerDialog).toBeVisible();

    await outerDialog.getByRole('button', { name: /Open inner|内側を開く/ }).click();
    const innerDialog = page.getByRole('alertdialog', { name: /Inner|内側のダイアログ/ });
    await expect(innerDialog).toBeVisible();

    // Inner dialog is stacked above outer dialog at its center point
    const innerBox = await innerDialog.boundingBox();
    expect(innerBox).not.toBeNull();
    const topElementIsInInner = await page.evaluate(
      ({ x, y }) => {
        const el = document.elementFromPoint(x, y);
        return Boolean(el?.closest('[role="alertdialog"]'));
      },
      { x: innerBox!.x + innerBox!.width / 2, y: innerBox!.y + innerBox!.height / 2 },
    );
    expect(topElementIsInInner).toBe(true);

    // First Escape closes only the inner dialog
    await page.keyboard.press('Escape');
    await expect(innerDialog).toBeHidden();
    await expect(outerDialog).toBeVisible();

    // Second Escape closes the outer dialog and restores focus to trigger
    await page.keyboard.press('Escape');
    await expect(outerDialog).toBeHidden();
    await expect(nestedTrigger).toBeFocused();

    // Dropdown inside a modal Dialog renders above the dialog and Escape closes only the dropdown
    const formTrigger = page.getByRole('button', { name: /Form|フォーム/ });
    await formTrigger.click();

    const formDialog = page.getByRole('dialog', { name: /Edit profile|プロフィールを編集/ });
    await expect(formDialog).toBeVisible();

    const petDropdown = formDialog.getByRole('combobox');
    await petDropdown.click();

    const petListbox = page.locator('.cdk-overlay-container [role="listbox"]');
    await expect(petListbox).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(petListbox).toBeHidden();
    await expect(formDialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(formDialog).toBeHidden();
    await expect(formTrigger).toBeFocused();
  });

  test('Popover (RTL): positioning="after" が RTL スコープでトリガーの左側へ配置される', async ({
    page,
  }) => {
    await page.goto('/components/popover', { waitUntil: 'networkidle' });

    const trigger = page.getByRole('button', { name: /after \(dark, RTL\)|after（ダーク、RTL）/ });
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox).not.toBeNull();

    await trigger.click();

    const surface = page.locator('.fui-popover-surface');
    await expect(surface).toBeVisible();
    const surfaceBox = await surface.boundingBox();
    expect(surfaceBox).not.toBeNull();
    // In RTL, "after" is to the left of the trigger
    expect(surfaceBox!.x + surfaceBox!.width).toBeLessThanOrEqual(triggerBox!.x + 2);
  });

  test('SearchBox: 入力右端クリックでネイティブキャンセルボタンが作動せず値が保持される', async ({
    page,
  }) => {
    await page.goto('/components/search', { waitUntil: 'networkidle' });

    const input = page.locator('fui-search-box input[type="search"]').first();
    await input.focus();
    await input.fill('fluent');

    const box = await input.boundingBox();
    expect(box).not.toBeNull();
    // Clicking near the trailing edge of the native <input type="search"> would trigger the
    // native WebKit/Chromium cancel button if it were not hidden by CSS.
    await page.mouse.click(box!.x + box!.width - 6, box!.y + box!.height / 2);
    await expect(input).toHaveValue('fluent');
  });
});
