import { type Signal, computed, linkedSignal } from '@angular/core';

/**
 * Animation of an element that stays in the DOM while it is closed. `null` before it is opened or
 * closed for the first time, and while `unmountOnClose` is set, where `animate.enter` and
 * `animate.leave` are used instead.
 * @internal
 */
export function createKeptMotion(
  open: Signal<boolean>,
  unmountOnClose: Signal<boolean>,
): Signal<'enter' | 'leave' | null> {
  const motion = linkedSignal<boolean, 'enter' | 'leave' | null>({
    source: open,
    computation: (isOpen, previous) => (previous ? (isOpen ? 'enter' : 'leave') : null),
  });
  return computed(() => (unmountOnClose() ? null : motion()));
}
