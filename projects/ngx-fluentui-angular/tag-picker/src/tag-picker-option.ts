import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

/**
 * Selectable option rendered inside {@link FuiTagPickerList}.
 */
@Component({
  selector: 'fui-tag-picker-option',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker-option.html',
  host: {
    class: 'fui-tag-picker-option',
    role: 'option',
    '[attr.id]': 'id',
    '[attr.aria-selected]': "selected() ? 'true' : 'false'",
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '[class.fui-tag-picker-option--active]': 'active()',
    '[class.fui-tag-picker-option--selected]': 'selected()',
    '[class.fui-tag-picker-option--disabled]': 'disabled()',
    '(mousedown)': 'onMouseDown($event)',
    '(click)': 'onClick()',
  },
})
export class FuiTagPickerOption {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);
  protected readonly id = inject(FuiIdGenerator).next('fui-tag-picker-option');

  /** Unique value added to {@link FuiTagPicker.value} when selected. */
  readonly value = input.required<string>();

  /** Disables selecting this option. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly selected = computed(() => this.ctx.value().includes(this.value()));
  protected readonly active = computed(() => this.ctx.activeOptionId() === this.id);

  constructor() {
    const unregister = this.ctx.registerOption({
      id: this.id,
      value: this.value,
      disabled: this.disabled,
      element: this.element,
    });
    inject(DestroyRef).onDestroy(unregister);
  }

  protected onMouseDown(event: MouseEvent): void {
    event.preventDefault();
  }

  protected onClick(): void {
    if (this.disabled()) {
      return;
    }
    this.ctx.selectOption(this.value());
  }
}
