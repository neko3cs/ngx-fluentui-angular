import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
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
    '[attr.aria-disabled]': 'ariaDisabled()',
    '[attr.tabindex]': 'hostTabIndex()',
  },
  template: `
    <span class="fui-button__icon"><ng-content select="[fuiButtonIcon]" /></span>
    <ng-content />
  `,
})
export class FuiButton {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isAnchor = this.hostElement.tagName?.toLowerCase() === 'a';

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

  /** Applies compact square sizing for buttons that render only an icon. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly isDisabled = computed(() => this.disabled() || this.disabledFocusable());

  protected readonly isNativeDisabled = computed(
    () => !this.isAnchor && this.disabled() && !this.disabledFocusable(),
  );

  protected readonly ariaDisabled = computed(() =>
    this.disabledFocusable() || (this.isAnchor && this.disabled()) ? 'true' : null,
  );

  protected readonly hostTabIndex = computed(() =>
    this.isAnchor && this.disabled() && !this.disabledFocusable() ? -1 : null,
  );

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const destroyRef = inject(DestroyRef);

      const handleClick = (event: MouseEvent): void => {
        if (this.isDisabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };

      const handleKeydown = (event: KeyboardEvent): void => {
        if (this.isDisabled() && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      };

      // Register in capture phase during construction so disabled/disabledFocusable buttons
      // suppress template `(click)` / `(keydown)` listeners and routerLink navigation.
      this.hostElement.addEventListener('click', handleClick, true);
      this.hostElement.addEventListener('keydown', handleKeydown, true);

      destroyRef.onDestroy(() => {
        this.hostElement.removeEventListener('click', handleClick, true);
        this.hostElement.removeEventListener('keydown', handleKeydown, true);
      });
    }
  }
}
