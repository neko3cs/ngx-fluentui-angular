import { type Directionality } from '@angular/cdk/bidi';
import { booleanAttribute, numberAttribute } from '@angular/core';

/**
 * Resolves whether `element` is rendered in an RTL direction, checking the nearest `[dir]`
 * ancestor first and falling back to Angular CDK's `Directionality`.
 * @internal
 */
export function isElementRtl(element: HTMLElement, directionality: Directionality | null): boolean {
  const dirAttr = element.closest('[dir]')?.getAttribute('dir');
  if (dirAttr === 'rtl') {
    return true;
  }
  if (dirAttr === 'ltr') {
    return false;
  }
  return directionality?.value === 'rtl';
}

/**
 * Input transform for optional numeric attributes (`undefined` / `null` / `''` → `undefined`).
 * @internal
 */
export function optionalNumberAttribute(value: unknown): number | undefined {
  return value == null || value === '' ? undefined : numberAttribute(value);
}

/**
 * Input transform for optional boolean attributes (`undefined` / `null` → `undefined`).
 * @internal
 */
export function optionalBooleanAttribute(value: unknown): boolean | undefined {
  return value == null ? undefined : booleanAttribute(value);
}
