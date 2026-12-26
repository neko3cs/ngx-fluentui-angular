import type { InteractivityChecker } from '@angular/cdk/a11y';

const TABBABLE_CANDIDATES =
  'a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], ' +
  'video[controls], [contenteditable], [tabindex]';

/** Returns the elements in `container` that Tab can reach. @internal */
export function getTabbableElements(
  container: Element,
  interactivity: InteractivityChecker,
): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_CANDIDATES)).filter(
    (element) => interactivity.isFocusable(element) && interactivity.isTabbable(element),
  );
}
