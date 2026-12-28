import { expect, test } from '@playwright/test';

test.describe('Complex real-browser interactions', () => {
  test('Overflow: コンテナ幅縮小で ResizeObserver が溢れ項目を検出しオーバーフローメニューへ集約する', async ({
    page,
  }) => {
    await page.goto('/components/overflow', { waitUntil: 'networkidle' });

    const range = page.locator('input[type="range"]').first();
    const meta = page.locator('.demo-meta').first();

    // Widen to 640px -> no hidden items
    await range.fill('640');
    await expect(meta).toContainText('Hidden toolbar items: 0');

    // Shrink to 220px -> items overflow into menu
    await range.fill('220');
    await expect
      .poll(async () => {
        const text = (await meta.textContent()) ?? '';
        const match = /Hidden toolbar items:\s*(\d+)/.exec(text);
        return match ? Number(match[1]) : 0;
      })
      .toBeGreaterThan(0);

    const moreBtn = page.getByRole('button', { name: 'More actions' });
    await expect(moreBtn).toBeVisible();
    await moreBtn.click();
    await expect(page.getByRole('menu')).toBeVisible();
  });

  test('DataGrid: ソート・行選択・列リサイズハンドルのポインタードラッグが機能する', async ({
    page,
  }) => {
    await page.goto('/components/table', { waitUntil: 'networkidle' });

    const grid = page.locator('fui-data-grid');
    const fileHeader = grid.locator('fui-data-grid-header-cell[columnid="file"]');

    // Sort by File column
    await fileHeader.click();
    await expect(page.locator('.demo-meta').first()).toContainText('Sort: file');

    // Row selection
    const firstRowCheckbox = grid
      .locator('fui-data-grid-body fui-data-grid-selection-cell')
      .first()
      .getByRole('checkbox');
    await firstRowCheckbox.click();
    await expect(page.locator('.demo-meta').first()).not.toContainText('Selected: (none)');

    // Column resize via pointer drag
    const handle = fileHeader.locator('fui-table-resize-handle');
    const initialWidth = (await fileHeader.boundingBox())!.width;
    const handleBox = (await handle.boundingBox())!;

    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      handleBox.x + handleBox.width / 2 + 50,
      handleBox.y + handleBox.height / 2,
      { steps: 5 },
    );
    await page.mouse.up();

    const resizedWidth = (await fileHeader.boundingBox())!.width;
    expect(resizedWidth).toBeGreaterThan(initialWidth + 20);
  });

  test('Slider: キーボードとポインター操作で値が更新される', async ({ page }) => {
    await page.goto('/components/slider', { waitUntil: 'networkidle' });

    const slider = page.getByRole('slider', { name: 'medium' });
    const valueMeta = page.locator('.demo-meta').first();
    const initial = Number(await valueMeta.textContent());

    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => Number(await valueMeta.textContent())).toBeGreaterThan(initial);
  });

  test('ColorPicker: ColorArea のポインタードラッグで色が更新される', async ({ page }) => {
    await page.goto('/components/color-picker', { waitUntil: 'networkidle' });

    const area = page.locator('fui-color-area').first();
    const hexMeta = page.locator('.demo-meta', { hasText: 'Hex:' });
    const initialHex = (await hexMeta.textContent())?.trim();

    const box = (await area.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.8);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.15, { steps: 5 });
    await page.mouse.up();

    await expect(hexMeta).not.toHaveText(initialHex ?? '');
  });

  test('Carousel: 次へ・前へボタンでアクティブスライドが切り替わる', async ({ page }) => {
    await page.goto('/components/carousel', { waitUntil: 'networkidle' });

    const carousel = page.locator('fui-carousel').first();
    const activeMeta = page.locator('.demo-meta').first();

    await expect(activeMeta).toContainText('Active index: 0');
    await carousel.locator('button[fuiCarouselButton][navType="next"]').click();
    await expect(activeMeta).toContainText('Active index: 1');
    await carousel.locator('button[fuiCarouselButton][navType="prev"]').click();
    await expect(activeMeta).toContainText('Active index: 0');
  });

  test('TagPicker: 候補からタグを追加し、Backspace で末尾のタグを削除できる', async ({ page }) => {
    await page.goto('/components/tag-picker', { waitUntil: 'networkidle' });

    const picker = page.locator('fui-tag-picker').first();
    const input = picker.locator('input[fuiTagPickerInput]');
    const tags = picker.locator('fui-tag');
    const beforeCount = await tags.count();

    await input.click();
    const option = page.locator('.cdk-overlay-container fui-tag-picker-option').first();
    await expect(option).toBeVisible();
    await option.click();
    await expect(tags).toHaveCount(beforeCount + 1);

    // Backspace on empty input removes last tag
    await input.focus();
    await page.keyboard.press('Backspace');
    await expect(tags).toHaveCount(beforeCount);
  });

  test('Tree: ブランチの開閉とキーボード操作が機能する', async ({ page }) => {
    await page.goto('/components/tree', { waitUntil: 'networkidle' });

    const tree = page.getByRole('tree', { name: 'Workspace files' });
    const branch = tree.locator('fui-tree-item[value="projects"]');
    const child = tree.locator('fui-tree-item[value="demo"]');

    const wasExpanded = (await branch.getAttribute('aria-expanded')) === 'true';
    await branch.focus();
    await page.keyboard.press(wasExpanded ? 'ArrowLeft' : 'ArrowRight');
    await expect(branch).toHaveAttribute('aria-expanded', wasExpanded ? 'false' : 'true');

    if (wasExpanded) {
      await expect(child).toBeHidden();
      await page.keyboard.press('ArrowRight');
      await expect(branch).toHaveAttribute('aria-expanded', 'true');
      await expect(child).toBeVisible();
    } else {
      await expect(child).toBeVisible();
    }
  });

  test('Toast: リッチトーストを発行し、Dismiss ボタンで閉じられる', async ({ page }) => {
    await page.goto('/components/toast', { waitUntil: 'networkidle' });

    await page
      .getByRole('button', { name: /Rich, stays open|リッチ表示（自動で閉じない）/ })
      .click();

    const toast = page.locator('fui-toast').first();
    await expect(toast).toBeVisible();

    await toast.getByRole('button', { name: /Dismiss|閉じる/ }).click();
    await expect(toast).toBeHidden();
  });
});
