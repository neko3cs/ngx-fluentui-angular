import { Directionality } from '@angular/cdk/bidi';
import { CdkConnectedOverlay, type OverlayRef } from '@angular/cdk/overlay';
import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  InjectionToken,
  Injector,
  PLATFORM_ID,
  effect,
  inject,
  untracked,
} from '@angular/core';
import type { Subscription } from 'rxjs';
import { FLUENT_THEME_SCOPE } from './fluent-theme-scope';

const THEME_SCOPE_ATTR = 'data-fui-theme-scope';

/** Overlay that has to know which overlays are opened from its content. @internal */
export interface FluentOverlayParent {
  /** Called when one is attached. Returns the function to call when it is detached. */
  addChildOverlay(): () => void;
}

/** Provided to the content of a {@link FluentOverlayParent}. @internal */
export const FLUENT_OVERLAY_PARENT = new InjectionToken<FluentOverlayParent>(
  'FLUENT_OVERLAY_PARENT',
);

/**
 * Propagates the effective Fluent theme scope (`data-fui-theme-scope`) and text direction (`dir`)
 * of the current injector position to a CDK overlay, keeping them in sync while it is open.
 *
 * Call it in an injection context or pass an `injector` located inside the `FluentProvider`
 * subtree. It does not add `.fui-fluent-provider` to the overlay so transparent overlays stay
 * intact. Returns an idempotent cleanup function; cleanup also runs on overlay detachment and
 * when the injector's `DestroyRef` is destroyed. No-op on the server.
 *
 * It also makes the overlay known to the `FuiPopover` that contains the injector position, if any.
 */
export function bindFluentOverlayTheme(overlayRef: OverlayRef, injector?: Injector): () => void {
  const resolver = injector ?? inject(Injector);
  if (!isPlatformBrowser(resolver.get(PLATFORM_ID))) {
    return () => {};
  }

  const scope = resolver.get(FLUENT_THEME_SCOPE);
  const directionality = resolver.get(Directionality, null, { optional: true });
  const destroyRef = resolver.get(DestroyRef, null, { optional: true });

  let lastScopeId: string | null | undefined;
  let lastDir: string | undefined;

  const apply = (): void => {
    const element = overlayRef.overlayElement;
    const scopeId = scope();
    if (scopeId !== lastScopeId) {
      lastScopeId = scopeId;
      if (scopeId === null) {
        element.removeAttribute(THEME_SCOPE_ATTR);
      } else {
        element.setAttribute(THEME_SCOPE_ATTR, scopeId);
      }
    }

    const dir = directionality?.valueSignal() ?? 'ltr';
    if (dir !== lastDir) {
      lastDir = dir;
      element.setAttribute('dir', dir);
      overlayRef.setDirection(dir);
    }
  };

  untracked(apply);
  const effectRef = effect(apply, { injector: resolver });
  const removeFromParent = resolver
    .get(FLUENT_OVERLAY_PARENT, null, { optional: true })
    ?.addChildOverlay();

  let detachSubscription: Subscription | undefined;
  let unregisterDestroy: (() => void) | undefined;
  let cleaned = false;

  const cleanup = (): void => {
    if (cleaned) {
      return;
    }
    cleaned = true;
    effectRef.destroy();
    removeFromParent?.();
    detachSubscription?.unsubscribe();
    unregisterDestroy?.();
  };

  detachSubscription = overlayRef.detachments().subscribe(cleanup);
  unregisterDestroy = destroyRef?.onDestroy(cleanup);

  return cleanup;
}

/**
 * Synchronizes the Fluent theme scope and `dir` to the overlay of a sibling `cdkConnectedOverlay`:
 * `<ng-template cdkConnectedOverlay fuiOverlayTheme ...>`.
 */
@Directive({ selector: '[fuiOverlayTheme]' })
export class FluentOverlayTheme {
  private readonly overlay = inject(CdkConnectedOverlay, { self: true });
  private readonly injector = inject(Injector);
  private unbind: (() => void) | null = null;

  constructor() {
    const attachSubscription = this.overlay.attach.subscribe(() => this.bind());
    const detachSubscription = this.overlay.detach.subscribe(() => this.release());

    // The overlay may already be attached when this directive is created.
    if (this.overlay.overlayRef?.hasAttached()) {
      this.bind();
    }

    inject(DestroyRef).onDestroy(() => {
      attachSubscription.unsubscribe();
      detachSubscription.unsubscribe();
      this.release();
    });
  }

  private bind(): void {
    this.release();
    this.unbind = bindFluentOverlayTheme(this.overlay.overlayRef, this.injector);
  }

  private release(): void {
    this.unbind?.();
    this.unbind = null;
  }
}
