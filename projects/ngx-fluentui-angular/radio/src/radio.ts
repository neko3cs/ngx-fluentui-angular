import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';

/** Layout of the radios in {@link FuiRadioGroup}, matching `@fluentui/react-components` v9. */
export type FuiRadioGroupLayout = 'vertical' | 'horizontal' | 'horizontal-stacked';

/** Label placement relative to the indicator of {@link FuiRadio}. */
export type FuiRadioLabelPosition = 'after' | 'below';

/**
 * Fluent 2 RadioGroup following `@fluentui/react-components` v9, implementing the Signal Forms
 * `FormValueControl<string>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * Radios are native `<input type="radio">` elements sharing one `name`, so the single tab stop and
 * arrow key selection (skipping disabled radios) are provided by the browser.
 */
@Component({
  selector: 'fui-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './radio.css',
  templateUrl: './radio-group.html',
  host: { class: 'fui-radio-group' },
})
export class FuiRadioGroup extends FuiFormControlBase implements FormValueControl<string> {
  private readonly generatedName = inject(FuiIdGenerator).next('radio-group');
  private readonly radios = contentChildren<FuiRadio>(
    forwardRef(() => FuiRadio),
    { descendants: true },
  );
  protected override readonly labelable = false;

  /** Value of the selected radio (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Layout. Defaults to `'vertical'`. `'horizontal-stacked'` places labels below the radios. */
  readonly layout = input<FuiRadioGroupLayout>('vertical');

  /** @internal */
  readonly radioName = computed(() => this.name() || this.generatedName);
  /** @internal */
  readonly radioRequired = this.resolvedRequired;

  /** Focuses the selected radio, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    const enabled = this.radios().filter((radio) => !radio.isDisabled());
    (enabled.find((radio) => radio.checked()) ?? enabled[0])?.focus(options);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }
}

/** Fluent 2 Radio following `@fluentui/react-components` v9. Place it in `<fui-radio-group>`. */
@Component({
  selector: 'fui-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './radio.html',
  host: {
    class: 'fui-radio',
    '[class.fui-radio--checked]': 'checked()',
    '[class.fui-radio--disabled]': 'isDisabled()',
    '[class.fui-radio--readonly]': 'group.readonly()',
    '[class.fui-radio--label-below]': "resolvedLabelPosition() === 'below'",
  },
})
export class FuiRadio {
  protected readonly group = inject(FuiRadioGroup);
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');

  /** Value written to the group's `value` when selected. */
  readonly value = input.required<string>();

  /** Label text. Can be combined with projected content. */
  readonly label = input<string>('');

  /** Label placement. Defaults to `'below'` in the `horizontal-stacked` layout, else `'after'`. */
  readonly labelPosition = input<FuiRadioLabelPosition | undefined>(undefined);

  readonly disabled = input(false, { transform: booleanAttribute });

  readonly checked = computed(() => this.group.value() === this.value());
  /** Whether this radio or the whole group is disabled. */
  readonly isDisabled = computed(() => this.disabled() || this.group.disabled());

  protected readonly resolvedLabelPosition = computed<FuiRadioLabelPosition>(
    () =>
      this.labelPosition() ?? (this.group.layout() === 'horizontal-stacked' ? 'below' : 'after'),
  );

  /** Focuses the inner native `<input>`. */
  focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Native `readonly` is not honored by radios, so cancel the selection. */
  protected onClick(event: Event): void {
    if (this.group.readonly()) {
      event.preventDefault();
    }
  }

  protected onChange(): void {
    this.group.value.set(this.value());
  }
}
