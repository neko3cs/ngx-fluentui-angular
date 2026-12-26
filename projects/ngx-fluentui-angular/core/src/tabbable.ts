import type { InteractivityChecker } from '@angular/cdk/a11y';

const TABBABLE_CANDIDATES =
  'a[href], area[href], button, input, select, textarea, details > summary:first-of-type, ' +
  'iframe, audio[controls], video[controls], [contenteditable], [tabindex]';

const NATIVE_TABBABLE_SELECTOR =
  'details > summary:first-of-type, audio[controls], video[controls]';

function hasNegativeTabIndex(element: HTMLElement): boolean {
  const value = element.getAttribute('tabindex');
  return value !== null && !Number.isNaN(Number(value)) && Number(value) < 0;
}

function isElementTabbable(element: HTMLElement, interactivity: InteractivityChecker): boolean {
  if (element.matches(':disabled') || element.closest('[inert]')) {
    return false;
  }
  if (element.matches(NATIVE_TABBABLE_SELECTOR)) {
    return interactivity.isVisible(element) && !hasNegativeTabIndex(element);
  }
  return interactivity.isFocusable(element) && interactivity.isTabbable(element);
}

/** Returns the elements in `container` that Tab can reach. @internal */
export function getTabbableElements(
  container: Element,
  interactivity: InteractivityChecker,
): HTMLElement[] {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(TABBABLE_CANDIDATES),
  ).filter((element) => isElementTabbable(element, interactivity));

  // For named radio groups, Tab only stops at the checked radio (or the first enabled one).
  const checkedGroups = new Map<string, boolean>();
  const seenUncheckedGroups = new Set<string>();
  const formIds = new WeakMap<HTMLFormElement, number>();
  let nextFormId = 0;

  const groupKey = (radio: HTMLInputElement): string => {
    const form = radio.form;
    let formId = 0;
    if (form) {
      formId = formIds.get(form) ?? ++nextFormId;
      formIds.set(form, formId);
    }
    return `${formId}:${radio.name}`;
  };

  return candidates.filter((element) => {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) {
      return true;
    }
    const key = groupKey(element);
    let hasChecked = checkedGroups.get(key);
    if (hasChecked === undefined) {
      const root = element.getRootNode() as Document | ShadowRoot | Element;
      const escaped =
        typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(element.name) : element.name;
      const group = root.querySelectorAll<HTMLInputElement>(
        `input[type="radio"][name="${escaped}"]`,
      );
      hasChecked = Array.from(group).some(
        (other) =>
          other.form === element.form && other.checked && isElementTabbable(other, interactivity),
      );
      checkedGroups.set(key, hasChecked);
    }
    if (hasChecked) {
      return element.checked;
    }
    if (seenUncheckedGroups.has(key)) {
      return false;
    }
    seenUncheckedGroups.add(key);
    return true;
  });
}
