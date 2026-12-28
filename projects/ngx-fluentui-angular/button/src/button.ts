import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  InjectionToken,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiActionElement } from '@neko3cs/ngx-fluentui-angular/core';

/** Visual emphasis variant for {@link FuiButton}, matching `@fluentui/react-components` v9. */
export type FuiButtonAppearance = 'secondary' | 'primary' | 'outline' | 'subtle' | 'transparent';

/** Size variant for {@link FuiButton}. */
export type FuiButtonSize = 'small' | 'medium' | 'large';

/** Corner shape variant for {@link FuiButton}. */
export type FuiButtonShape = 'rounded' | 'circular' | 'square';

/** Placement of the projected `[fuiButtonIcon]` relative to button label text. */
export type FuiButtonIconPosition = 'before' | 'after';

/** Variants shared by the buttons of a `<fui-split-button>`. @internal */
export interface FuiButtonGroup {
  readonly appearance: Signal<FuiButtonAppearance>;
  readonly size: Signal<FuiButtonSize>;
  readonly shape: Signal<FuiButtonShape>;
  readonly disabled: Signal<boolean>;
  readonly disabledFocusable: Signal<boolean>;
}

/** @internal */
export const FUI_BUTTON_GROUP = new InjectionToken<FuiButtonGroup>('FUI_BUTTON_GROUP');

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
  templateUrl: './button.html',
  host: {
    class: 'fui-button',
    '[class.fui-button--primary]': "resolvedAppearance() === 'primary'",
    '[class.fui-button--outline]': "resolvedAppearance() === 'outline'",
    '[class.fui-button--subtle]': "resolvedAppearance() === 'subtle'",
    '[class.fui-button--transparent]': "resolvedAppearance() === 'transparent'",
    '[class.fui-button--small]': "resolvedSize() === 'small'",
    '[class.fui-button--large]': "resolvedSize() === 'large'",
    '[class.fui-button--circular]': "resolvedShape() === 'circular'",
    '[class.fui-button--square]': "resolvedShape() === 'square'",
    '[class.fui-button--icon-after]': "iconPosition() === 'after'",
    '[class.fui-button--icon-only]': 'iconOnly()',
    '[class.fui-button--disabled]': 'isDisabled()',
  },
})
export class FuiButton extends FuiActionElement {
  private readonly group = inject(FUI_BUTTON_GROUP, { optional: true });

  /** Visual appearance of the button. Defaults to `'secondary'`. */
  readonly appearance = input<FuiButtonAppearance>('secondary');

  /** Size of the button. Defaults to `'medium'`. */
  readonly size = input<FuiButtonSize>('medium');

  /** Corner shape of the button. Defaults to `'rounded'`. */
  readonly shape = input<FuiButtonShape>('rounded');

  /** Position of the `[fuiButtonIcon]` slot relative to the button label. Defaults to `'before'`. */
  readonly iconPosition = input<FuiButtonIconPosition>('before');

  /**
   * Applies compact square sizing for buttons that render only an icon.
   * Must be specified explicitly (unlike React v9's automatic children detection).
   */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly resolvedAppearance = computed(
    () => this.group?.appearance() ?? this.appearance(),
  );
  protected readonly resolvedSize = computed(() => this.group?.size() ?? this.size());
  protected readonly resolvedShape = computed(() => this.group?.shape() ?? this.shape());

  protected override isDisabledByGroup(): boolean {
    return this.group?.disabled() ?? false;
  }

  protected override isDisabledFocusableByGroup(): boolean {
    return this.group?.disabledFocusable() ?? false;
  }
}
