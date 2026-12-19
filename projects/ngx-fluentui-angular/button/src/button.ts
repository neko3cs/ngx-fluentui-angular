import { isPlatformBrowser } from '@angular/common';
import {
  type AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
  PLATFORM_ID,
  SecurityContext,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, type SafeUrl } from '@angular/platform-browser';

/** Visual emphasis variant for {@link FuiButton}, matching `@fluentui/react-components` v9. */
export type FuiButtonAppearance = 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent';

/** Size variant for {@link FuiButton}. */
export type FuiButtonSize = 'small' | 'medium' | 'large';

/** Corner shape variant for {@link FuiButton}. */
export type FuiButtonShape = 'rounded' | 'circular' | 'square';

/** Placement of the projected `[fuiButtonIcon]` relative to button label text. */
export type FuiButtonIconPosition = 'before' | 'after';

/**
 * Marks an element to be projected into the icon slot of {@link FuiButton}.
 */
@Directive({
  selector: '[fuiButtonIcon]',
})
export class FuiButtonIcon {}

/**
 * Fluent 2 Button component following `@fluentui/react-components` v9 specifications.
 *
 * Applied via attribute selector to native `<button fuiButton>` and `<a fuiButton>` elements
 * to preserve native form submission, routing, and accessibility semantics.
 *
 * Notes on Angular-specific differences from React v9:
 * - Native `<button>` `type` is not forced to `"button"` so `<form>` submission works natively.
 *   Specify `type="button"` explicitly inside forms when submission is not intended.
 * - Compact square sizing for icon-only buttons requires the explicit `iconOnly` input.
 * - Prefer `[disabledFocusable]`, `[aria-disabled]`, `[href]`, `[tabindex]`, and `[role]`
 *   (or static attributes) over `[attr.*]` bindings so disabled transitions and SSR
 *   pre-hydration guards stay in sync.
 */
@Component({
  selector: 'button[fuiButton], a[fuiButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './button.css',
  host: {
    class: 'fui-button',
    '[class.fui-button--primary]': "appearance() === 'primary'",
    '[class.fui-button--outline]': "appearance() === 'outline'",
    '[class.fui-button--subtle]': "appearance() === 'subtle'",
    '[class.fui-button--transparent]': "appearance() === 'transparent'",
    '[class.fui-button--small]': "size() === 'small'",
    '[class.fui-button--large]': "size() === 'large'",
    '[class.fui-button--circular]': "shape() === 'circular'",
    '[class.fui-button--square]': "shape() === 'square'",
    '[class.fui-button--icon-after]': "iconPosition() === 'after'",
    '[class.fui-button--icon-only]': 'iconOnly()',
    '[class.fui-button--disabled]': 'isDisabled()',
    '[attr.disabled]': "isNativeDisabled() ? '' : null",
    '[style.pointer-events]': "isPreHydrationDisabledAnchor() ? 'none' : null",
  },
  template: `
    <span class="fui-button__icon"><ng-content select="[fuiButtonIcon]" /></span>
    <ng-content />
  `,
})
export class FuiButton implements AfterViewChecked {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly sanitizer = inject(DomSanitizer);
  private readonly isAnchor = this.hostElement.tagName?.toLowerCase() === 'a';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // Read static template attributes via HostAttributeToken (never from live DOM, so SSR-emitted
  // attributes are never mistaken for user-authored attributes during hydration).
  private readonly staticHref = inject(new HostAttributeToken('href'), { optional: true });
  private readonly staticRouterLink = inject(new HostAttributeToken('routerLink'), {
    optional: true,
  });
  private readonly staticTabIndex = inject(new HostAttributeToken('tabindex'), { optional: true });
  private readonly staticRole = inject(new HostAttributeToken('role'), { optional: true });
  private readonly staticAriaDisabled = inject(new HostAttributeToken('aria-disabled'), {
    optional: true,
  });

  /** Tracks whether client rendering/hydration has completed (prevents pre-hydration event replay bypass). */
  private readonly isHydrated = signal(false);

  /** Tracks whether an anchor received a DOM `href` via `[attr.href]` (outside `[href]` / `routerLink`). */
  private readonly hasDomAttrHref = signal(false);

  /** Tracks which attributes `FuiButton` wrote so unrelated `[attr.*]` bindings are left untouched. */
  private didManageAriaDisabled = false;
  private didManageTabIndex = false;
  private didManageRole = false;
  private didManageHref = false;
  private cachedExternalHref: string | null = null;

  /** Visual appearance of the button. Defaults to `'secondary'`. */
  readonly appearance = input<FuiButtonAppearance>('secondary');

  /** Size of the button. Defaults to `'medium'`. */
  readonly size = input<FuiButtonSize>('medium');

  /** Corner shape of the button. Defaults to `'rounded'`. */
  readonly shape = input<FuiButtonShape>('rounded');

  /** Position of the `[fuiButtonIcon]` slot relative to the button label. Defaults to `'before'`. */
  readonly iconPosition = input<FuiButtonIconPosition>('before');

  /** Disables the button and prevents user interaction. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Disables user interaction while keeping the button focusable for keyboard and assistive
   * technology users, setting `aria-disabled="true"` instead of the native `disabled` attribute.
   */
  readonly disabledFocusable = input(false, { transform: booleanAttribute });

  /**
   * Applies compact square sizing for buttons that render only an icon.
   * Must be specified explicitly (unlike React v9's automatic children detection).
   */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  /**
   * Tracks dynamic `[href]` bindings on `<a fuiButton>` (sanitized with `DomSanitizer` before
   * writing to DOM) so disabled anchors do not leak `href`.
   */
  readonly hrefInput = input<string | SafeUrl | null | undefined>(undefined, { alias: 'href' });

  /**
   * Observes `[routerLink]` without importing `@angular/router` so `/button` stays usable in
   * applications without the router package.
   */
  readonly routerLinkInput = input<unknown>(undefined, { alias: 'routerLink' });

  /** Tracks dynamic `[tabindex]` bindings on both `<button>` and `<a>`. */
  readonly tabIndexInput = input<number | string | null | undefined>(undefined, {
    alias: 'tabindex',
  });

  /** Tracks dynamic `[role]` bindings on both `<button>` and `<a>`. */
  readonly roleInput = input<string | null | undefined>(undefined, { alias: 'role' });

  /** Tracks static or bound `aria-disabled` so `aria-disabled="true"` applies disabled behavior. */
  readonly ariaDisabledInput = input<boolean | 'true' | 'false' | null | undefined>(undefined, {
    alias: 'aria-disabled',
  });

  private readonly userAriaDisabled = computed(() => {
    const bound = this.ariaDisabledInput();
    return bound !== undefined ? bound : this.staticAriaDisabled;
  });

  private readonly isAriaDisabledByUser = computed(() => {
    const value = this.userAriaDisabled();
    return value === true || value === 'true';
  });

  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledFocusable() || this.isAriaDisabledByUser(),
  );

  private readonly hasActiveRouterLink = computed(() => {
    const bound = this.routerLinkInput();
    if (bound !== undefined) {
      return bound !== null;
    }
    return this.staticRouterLink !== null;
  });

  private readonly anchorHasLinkTarget = computed(() => {
    if (!this.isAnchor) {
      return false;
    }
    return (
      this.hasActiveRouterLink() ||
      this.hrefInput() != null ||
      this.staticHref !== null ||
      this.hasDomAttrHref()
    );
  });

  /**
   * Uses native `disabled` on `<button>` when disabled (and not focusable),
   * and also during SSR / prior to hydration for `disabledFocusable` / `aria-disabled="true"`
   * so pre-hydration clicks cannot be replayed directly to template `(click)` listeners.
   */
  protected readonly isNativeDisabled = computed(
    () =>
      !this.isAnchor &&
      ((this.disabled() && !this.disabledFocusable()) ||
        ((this.disabledFocusable() || this.isAriaDisabledByUser()) && !this.isHydrated())),
  );

  /**
   * Prevents pre-hydration pointer clicks on disabled anchors from being queued for event replay.
   */
  protected readonly isPreHydrationDisabledAnchor = computed(
    () => this.isAnchor && this.isDisabled() && !this.isHydrated(),
  );

  private readonly resolvedAriaDisabled = computed<'true' | 'false' | null>(() => {
    if (
      this.disabledFocusable() ||
      (this.isAnchor && this.disabled()) ||
      this.isAriaDisabledByUser()
    ) {
      return 'true';
    }
    const userValue = this.userAriaDisabled();
    if (userValue === false || userValue === 'false') {
      return 'false';
    }
    return null;
  });

  private readonly resolvedTabIndex = computed<string | null>(() => {
    if (this.isAnchor && this.disabled() && !this.disabledFocusable()) {
      return '-1';
    }
    const bound = this.tabIndexInput();
    if (bound !== undefined) {
      return bound !== null ? String(bound) : null;
    }
    if (this.staticTabIndex !== null) {
      return this.staticTabIndex;
    }
    if (this.isAnchor && (!this.anchorHasLinkTarget() || this.disabledFocusable())) {
      return '0';
    }
    return null;
  });

  private readonly resolvedRole = computed<string | null>(() => {
    const bound = this.roleInput();
    if (bound !== undefined) {
      return bound;
    }
    if (this.staticRole !== null) {
      return this.staticRole;
    }
    if (this.isAnchor) {
      if (this.isDisabled() && this.anchorHasLinkTarget()) {
        return 'link';
      }
      if (!this.anchorHasLinkTarget()) {
        return 'button';
      }
    }
    return null;
  });

  constructor() {
    if (this.isAnchor) {
      // Run href sync before tabindex/role effects so `[attr.href]` is detected first.
      effect(() => {
        this.syncAnchorHref();
      });
    }

    // Sync aria-disabled, tabindex, and role purely from signals + HostAttributeToken without
    // reading live DOM, and only remove attributes that FuiButton itself wrote so user `[attr.*]`
    // bindings remain intact.
    effect(() => {
      const target = this.resolvedAriaDisabled();
      if (target !== null) {
        this.didManageAriaDisabled = true;
        this.hostElement.setAttribute('aria-disabled', target);
      } else if (this.didManageAriaDisabled) {
        this.hostElement.removeAttribute('aria-disabled');
        this.didManageAriaDisabled = false;
      }
    });

    effect(() => {
      const tabIndex = this.resolvedTabIndex();
      if (tabIndex !== null) {
        this.didManageTabIndex = true;
        this.hostElement.setAttribute('tabindex', tabIndex);
      } else if (this.didManageTabIndex) {
        this.hostElement.removeAttribute('tabindex');
        this.didManageTabIndex = false;
      }
    });

    effect(() => {
      const role = this.resolvedRole();
      if (role !== null) {
        this.didManageRole = true;
        this.hostElement.setAttribute('role', role);
      } else if (this.didManageRole) {
        this.hostElement.removeAttribute('role');
        this.didManageRole = false;
      }
    });

    if (this.isBrowser) {
      afterNextRender(() => {
        this.isHydrated.set(true);
      });

      const destroyRef = inject(DestroyRef);

      const isInteractionBlocked = (): boolean =>
        this.isDisabled() ||
        (!this.didManageAriaDisabled && this.hostElement.getAttribute('aria-disabled') === 'true');

      const handleClick = (event: MouseEvent): void => {
        if (isInteractionBlocked()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };

      const handleKeydown = (event: KeyboardEvent): void => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          return;
        }

        if (isInteractionBlocked()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }

        // Emulate native button keyboard activation for anchors without a link target
        if (this.isAnchor && !this.anchorHasLinkTarget()) {
          if (event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) {
              this.hostElement.click();
            }
          } else if (event.key === ' ') {
            // Prevent page scroll on Space keydown; activation fires on keyup (v9 parity)
            event.preventDefault();
          }
        }
      };

      const handleKeyup = (event: KeyboardEvent): void => {
        if (event.key !== ' ') {
          return;
        }

        if (isInteractionBlocked()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }

        if (this.isAnchor && !this.anchorHasLinkTarget()) {
          event.preventDefault();
          this.hostElement.click();
        }
      };

      // Register in capture phase during construction so disabled/disabledFocusable buttons
      // suppress template `(click)` / `(keydown)` listeners, middle-click (`auxclick`),
      // and routerLink navigation.
      this.hostElement.addEventListener('click', handleClick, true);
      this.hostElement.addEventListener('auxclick', handleClick, true);
      this.hostElement.addEventListener('keydown', handleKeydown, true);
      this.hostElement.addEventListener('keyup', handleKeyup, true);

      destroyRef.onDestroy(() => {
        this.hostElement.removeEventListener('click', handleClick, true);
        this.hostElement.removeEventListener('auxclick', handleClick, true);
        this.hostElement.removeEventListener('keydown', handleKeydown, true);
        this.hostElement.removeEventListener('keyup', handleKeyup, true);
      });
    }
  }

  ngAfterViewChecked(): void {
    if (this.isAnchor) {
      this.syncAnchorHref();
    }
  }

  private syncAnchorHref(): void {
    const disabled = this.isDisabled();
    const boundHref = this.hrefInput();
    const hasExplicitHref = boundHref !== undefined || this.staticHref !== null;

    if (hasExplicitHref) {
      if (disabled) {
        this.didManageHref = true;
        if (this.hostElement.hasAttribute('href')) {
          this.hostElement.removeAttribute('href');
        }
      } else {
        const rawHref = boundHref !== undefined ? boundHref : this.staticHref;
        const sanitized =
          rawHref !== null ? this.sanitizer.sanitize(SecurityContext.URL, rawHref) : null;
        if (sanitized !== null) {
          this.didManageHref = true;
          if (this.hostElement.getAttribute('href') !== sanitized) {
            this.hostElement.setAttribute('href', sanitized);
          }
        } else if (this.didManageHref) {
          this.hostElement.removeAttribute('href');
          this.didManageHref = false;
        }
      }
      return;
    }

    // Anchor using RouterLink or [attr.href]: never delete an external href while enabled.
    const hasRouterLink = this.hasActiveRouterLink();
    if (!hasRouterLink && this.routerLinkInput() === null) {
      // Clear cached RouterLink href if [routerLink] was explicitly cleared to null
      this.cachedExternalHref = null;
      this.didManageHref = false;
    }

    const currentDomHref = this.hostElement.getAttribute('href');
    if (disabled) {
      if (currentDomHref !== null) {
        this.cachedExternalHref = currentDomHref;
        if (!hasRouterLink) {
          this.hasDomAttrHref.set(true);
        }
        this.didManageHref = true;
        this.hostElement.removeAttribute('href');
      }
    } else {
      if (currentDomHref !== null) {
        if (!hasRouterLink) {
          this.hasDomAttrHref.set(true);
        }
        // External binding wrote a fresh href; discard any stale cached value
        this.cachedExternalHref = null;
        this.didManageHref = false;
      } else if (this.didManageHref && this.cachedExternalHref !== null) {
        this.hostElement.setAttribute('href', this.cachedExternalHref);
        this.cachedExternalHref = null;
        this.didManageHref = false;
      } else if (!this.didManageHref && this.hasDomAttrHref()) {
        this.hasDomAttrHref.set(false);
      }
    }
  }
}
