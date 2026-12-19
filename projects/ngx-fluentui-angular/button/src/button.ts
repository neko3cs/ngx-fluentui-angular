import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';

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
  },
  template: `
    <span class="fui-button__icon"><ng-content select="[fuiButtonIcon]" /></span>
    <ng-content />
  `,
})
export class FuiButton {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isAnchor = this.hostElement.tagName?.toLowerCase() === 'a';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Tracks whether client rendering/hydration has completed (prevents pre-hydration event replay bypass). */
  private readonly isHydrated = signal(false);

  /** Preserves an anchor's `href` while disabled so it can be restored when re-enabled. */
  private savedHref: string | null = null;

  /** Tracks whether `FuiButton` itself set an attribute so user-owned attributes are never clobbered. */
  private managedAriaDisabled = false;
  private savedAriaDisabled: string | null = null;
  private managedTabIndex = false;
  private savedTabIndex: string | null = null;
  private managedRole = false;
  private savedRole: string | null = null;

  /** Tracks whether the anchor originally has a link target (`href` / `routerLink`). */
  private readonly anchorHasLinkTarget = signal(
    this.isAnchor && this.hostElement.hasAttribute('href'),
  );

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

  /** Reads static or bound `aria-disabled` so `aria-disabled="true"` also applies disabled styling & suppression. */
  readonly ariaDisabledInput = input<boolean | 'true' | 'false' | null | undefined>(undefined, {
    alias: 'aria-disabled',
  });

  private readonly isAriaDisabledByUser = computed(
    () => this.ariaDisabledInput() === true || this.ariaDisabledInput() === 'true',
  );

  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledFocusable() || this.isAriaDisabledByUser(),
  );

  /**
   * Uses native `disabled` on `<button>` when disabled (and not focusable),
   * and also during SSR / prior to hydration for `disabledFocusable` so pre-hydration clicks
   * cannot be replayed directly to template `(click)` listeners.
   */
  protected readonly isNativeDisabled = computed(
    () =>
      !this.isAnchor &&
      ((this.disabled() && !this.disabledFocusable()) ||
        (this.disabledFocusable() && !this.isHydrated())),
  );

  private readonly shouldSetAriaDisabled = computed(
    () => this.disabledFocusable() || (this.isAnchor && this.disabled()),
  );

  private readonly desiredAnchorTabIndex = computed<string | null>(() => {
    if (!this.isAnchor) {
      return null;
    }
    if (this.disabled() && !this.disabledFocusable()) {
      return '-1';
    }
    if (!this.anchorHasLinkTarget() || this.disabledFocusable()) {
      return '0';
    }
    return null;
  });

  private readonly desiredAnchorRole = computed<string | null>(() => {
    if (!this.isAnchor) {
      return null;
    }
    if (this.isDisabled() && this.anchorHasLinkTarget()) {
      return 'link';
    }
    if (!this.anchorHasLinkTarget()) {
      return 'button';
    }
    return null;
  });

  constructor() {
    // Manage aria-disabled without overwriting user-specified [attr.aria-disabled]
    effect(() => {
      if (this.shouldSetAriaDisabled()) {
        if (!this.managedAriaDisabled) {
          this.savedAriaDisabled = this.hostElement.getAttribute('aria-disabled');
          this.managedAriaDisabled = true;
        }
        this.hostElement.setAttribute('aria-disabled', 'true');
      } else if (this.managedAriaDisabled) {
        if (this.savedAriaDisabled !== null) {
          this.hostElement.setAttribute('aria-disabled', this.savedAriaDisabled);
        } else {
          this.hostElement.removeAttribute('aria-disabled');
        }
        this.savedAriaDisabled = null;
        this.managedAriaDisabled = false;
      }
    });

    if (this.isAnchor) {
      // Manage href removal/restoration while disabled
      effect(() => {
        const disabled = this.isDisabled();
        const currentHref = this.hostElement.getAttribute('href');

        if (currentHref !== null) {
          this.anchorHasLinkTarget.set(true);
        }

        if (disabled) {
          if (currentHref !== null) {
            this.savedHref = currentHref;
            this.hostElement.removeAttribute('href');
          }
        } else if (this.savedHref !== null) {
          if (currentHref === null) {
            this.hostElement.setAttribute('href', this.savedHref);
          }
          this.savedHref = null;
        }
      });

      // Manage anchor tabindex without overwriting user-specified tabindex / [attr.tabindex]
      effect(() => {
        const desired = this.desiredAnchorTabIndex();
        if (desired !== null) {
          if (!this.managedTabIndex) {
            this.savedTabIndex = this.hostElement.getAttribute('tabindex');
            this.managedTabIndex = true;
          }
          // Preserve explicit user tabindex unless forced to -1 by disabled state
          if (desired === '-1' || this.savedTabIndex === null) {
            this.hostElement.setAttribute('tabindex', desired);
          }
        } else if (this.managedTabIndex) {
          if (this.savedTabIndex !== null) {
            this.hostElement.setAttribute('tabindex', this.savedTabIndex);
          } else {
            this.hostElement.removeAttribute('tabindex');
          }
          this.savedTabIndex = null;
          this.managedTabIndex = false;
        }
      });

      // Manage anchor role without overwriting user-specified role / [attr.role]
      effect(() => {
        const desired = this.desiredAnchorRole();
        if (desired !== null) {
          if (!this.managedRole) {
            this.savedRole = this.hostElement.getAttribute('role');
            this.managedRole = true;
          }
          if (this.savedRole === null) {
            this.hostElement.setAttribute('role', desired);
          }
        } else if (this.managedRole) {
          if (this.savedRole !== null) {
            this.hostElement.setAttribute('role', this.savedRole);
          } else {
            this.hostElement.removeAttribute('role');
          }
          this.savedRole = null;
          this.managedRole = false;
        }
      });
    }

    if (this.isBrowser) {
      afterNextRender(() => {
        if (this.isAnchor && this.hostElement.hasAttribute('href')) {
          this.anchorHasLinkTarget.set(true);
        }
        this.isHydrated.set(true);
      });

      const destroyRef = inject(DestroyRef);

      const isInteractionBlocked = (): boolean =>
        this.isDisabled() || this.hostElement.getAttribute('aria-disabled') === 'true';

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

        // Emulate native button keyboard activation for anchors without an href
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

      destroyRef.onDestroy(() => {
        this.hostElement.removeEventListener('click', handleClick, true);
        this.hostElement.removeEventListener('auxclick', handleClick, true);
        this.hostElement.removeEventListener('keydown', handleKeydown, true);
      });
    }
  }
}
