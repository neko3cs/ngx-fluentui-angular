import type { FuiTreeItemValue, FuiTreeOpenChangeType } from './tree-context';

export interface TreeNavigationCallbacks {
  readonly isOpen: (value: FuiTreeItemValue) => boolean;
  readonly requestOpenChange: (
    value: FuiTreeItemValue,
    open: boolean,
    type: FuiTreeOpenChangeType,
    event: Event,
  ) => void;
  readonly setActiveValue: (value: FuiTreeItemValue) => void;
  readonly onNavigate?: (value: FuiTreeItemValue, type: string, event: KeyboardEvent) => void;
}

export function getVisibleTreeItems(rootElement: HTMLElement): HTMLElement[] {
  const candidates = Array.from(rootElement.querySelectorAll<HTMLElement>('[role="treeitem"]'));
  return candidates.filter((el) => {
    let parent = el.parentElement;
    while (parent && parent !== rootElement) {
      if (parent.hasAttribute('hidden')) {
        return false;
      }
      parent = parent.parentElement;
    }
    return true;
  });
}

function getItemValue(el: HTMLElement): FuiTreeItemValue | undefined {
  const raw = el.getAttribute('data-fui-tree-item-value');
  if (raw === null) {
    return undefined;
  }
  const typeAttr = el.getAttribute('data-fui-tree-item-value-type');
  return typeAttr === 'number' ? Number(raw) : raw;
}

function getItemLevel(el: HTMLElement): number {
  const raw = el.getAttribute('aria-level');
  const parsed = raw ? Number.parseInt(raw, 10) : 1;
  return Number.isNaN(parsed) ? 1 : parsed;
}

function focusItem(
  el: HTMLElement,
  callbacks: TreeNavigationCallbacks,
  type: string,
  event: KeyboardEvent,
): void {
  const val = getItemValue(el);
  if (val !== undefined) {
    callbacks.setActiveValue(val);
    callbacks.onNavigate?.(val, type, event);
  }
  el.focus();
}

export function handleTreeItemKeydown(
  rootElement: HTMLElement,
  value: FuiTreeItemValue,
  itemElement: HTMLElement,
  event: KeyboardEvent,
  callbacks: TreeNavigationCallbacks,
): void {
  const items = getVisibleTreeItems(rootElement);
  const currentIndex = items.indexOf(itemElement);
  if (currentIndex < 0) {
    return;
  }

  const key = event.key;
  const isBranch = itemElement.getAttribute('aria-expanded') !== null;
  const isOpen = isBranch && callbacks.isOpen(value);
  const currentLevel = getItemLevel(itemElement);

  if (key === 'ArrowDown') {
    event.preventDefault();
    const next = items[currentIndex + 1];
    if (next) {
      focusItem(next, callbacks, 'ArrowDown', event);
    }
    return;
  }

  if (key === 'ArrowUp') {
    event.preventDefault();
    const prev = items[currentIndex - 1];
    if (prev) {
      focusItem(prev, callbacks, 'ArrowUp', event);
    }
    return;
  }

  if (key === 'Home') {
    event.preventDefault();
    const first = items[0];
    if (first) {
      focusItem(first, callbacks, 'Home', event);
    }
    return;
  }

  if (key === 'End') {
    event.preventDefault();
    const last = items[items.length - 1];
    if (last) {
      focusItem(last, callbacks, 'End', event);
    }
    return;
  }

  if (key === 'ArrowRight') {
    if (isBranch) {
      event.preventDefault();
      if (!isOpen) {
        callbacks.requestOpenChange(value, true, 'ArrowRight', event);
      } else {
        const next = items[currentIndex + 1];
        if (next && getItemLevel(next) > currentLevel) {
          focusItem(next, callbacks, 'ArrowRight', event);
        }
      }
    }
    return;
  }

  if (key === 'ArrowLeft') {
    event.preventDefault();
    if (isBranch && isOpen) {
      callbacks.requestOpenChange(value, false, 'ArrowLeft', event);
      return;
    }
    // Move to nearest preceding item with lower aria-level (parent)
    if (currentLevel > 1) {
      for (let i = currentIndex - 1; i >= 0; i--) {
        if (getItemLevel(items[i]) < currentLevel) {
          focusItem(items[i], callbacks, 'ArrowLeft', event);
          return;
        }
      }
    }
    return;
  }

  if (key === '*') {
    event.preventDefault();
    expandSiblingBranches(items, currentIndex, currentLevel, callbacks, event);
    return;
  }

  if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && key !== ' ') {
    focusTypeAheadMatch(items, currentIndex, key, callbacks, event);
  }
}

function expandSiblingBranches(
  items: readonly HTMLElement[],
  currentIndex: number,
  currentLevel: number,
  callbacks: TreeNavigationCallbacks,
  event: KeyboardEvent,
): void {
  let start = currentIndex;
  while (start > 0 && getItemLevel(items[start - 1]) >= currentLevel) {
    start--;
  }
  let end = currentIndex;
  while (end < items.length - 1 && getItemLevel(items[end + 1]) >= currentLevel) {
    end++;
  }
  for (let i = start; i <= end; i++) {
    const sibling = items[i];
    if (
      getItemLevel(sibling) !== currentLevel ||
      sibling.getAttribute('aria-expanded') !== 'false'
    ) {
      continue;
    }
    const siblingVal = getItemValue(sibling);
    if (siblingVal !== undefined) {
      callbacks.requestOpenChange(siblingVal, true, 'Asterisk', event);
    }
  }
}

function focusTypeAheadMatch(
  items: readonly HTMLElement[],
  currentIndex: number,
  key: string,
  callbacks: TreeNavigationCallbacks,
  event: KeyboardEvent,
): void {
  const needle = key.toLowerCase();
  for (let offset = 1; offset <= items.length; offset++) {
    const candidate = items[(currentIndex + offset) % items.length];
    const text = (candidate.textContent ?? '').trim().toLowerCase();
    if (text.startsWith(needle)) {
      event.preventDefault();
      focusItem(candidate, callbacks, 'TypeAhead', event);
      return;
    }
  }
}
