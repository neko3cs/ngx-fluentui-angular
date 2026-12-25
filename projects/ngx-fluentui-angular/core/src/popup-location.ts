import {
  CDK_CONNECTED_OVERLAY_DEFAULT_CONFIG,
  type FlexibleOverlayPopoverLocation,
  OVERLAY_DEFAULT_CONFIG,
} from '@angular/cdk/overlay';
import { ElementRef, type Signal, computed, inject } from '@angular/core';

/**
 * Value for `cdkConnectedOverlayUsePopover` that renders the overlay at the end of the host element
 * while `inline` is set, instead of under `<body>`. Must be called in an injection context.
 *
 * The CDK reads it when the overlay opens for the first time, and ignores it in browsers without the
 * Popover API.
 * @internal
 */
export function injectPopupLocation(
  inline: Signal<boolean>,
): Signal<FlexibleOverlayPopoverLocation | null> {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  // Binding the input discards the app's defaults, so they have to be read here.
  const defaultLocation =
    inject(CDK_CONNECTED_OVERLAY_DEFAULT_CONFIG, { optional: true })?.usePopover ??
    (inject(OVERLAY_DEFAULT_CONFIG, { optional: true })?.usePopover === false ? null : 'global');
  return computed(() => (inline() ? { type: 'parent', element } : defaultLocation));
}
