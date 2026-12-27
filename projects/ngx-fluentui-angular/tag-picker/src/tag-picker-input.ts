import { Directionality } from '@angular/cdk/bidi';
import { DestroyRef, Directive, ElementRef, computed, inject, model } from '@angular/core';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

/**
 * Search / filter input inside {@link FuiTagPickerControl}.
 * Apply to a native `<input>`: `<input fuiTagPickerInput [(value)]="query" placeholder="Select..." />`.
 */
@Directive({
  selector: 'input[fuiTagPickerInput]',
  host: {
    class: 'fui-tag-picker-input',
    type: 'text',
    role: 'combobox',
    autocomplete: 'off',
    '[attr.id]': 'ctx.resolvedId()',
    '[attr.aria-label]': 'ctx.ariaLabel()',
    '[attr.aria-labelledby]': 'ctx.ariaLabelledBy()',
    '[attr.aria-describedby]': 'ctx.ariaDescribedBy()',
    '[attr.aria-invalid]': "ctx.invalid() ? 'true' : null",
    '[attr.aria-required]': "ctx.required() ? 'true' : null",
    '[attr.aria-expanded]': "ctx.noPopover() ? null : (ctx.open() ? 'true' : 'false')",
    '[attr.aria-controls]': 'ctx.noPopover() || !ctx.open() ? null : ctx.listboxId',
    '[attr.aria-activedescendant]': 'ctx.open() ? ctx.activeOptionId() : null',
    '[disabled]': 'ctx.disabled()',
    '[readOnly]': 'ctx.readonly()',
    '[value]': 'value()',
    '(input)': 'onInput($event)',
    '(click)': 'onClick()',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTagPickerInput {
  private readonly inputElement = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  protected readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);
  private readonly directionality = inject(Directionality, { optional: true });

  /** Current filter text (two-way bindable). */
  readonly value = model<string>('');

  protected readonly isRtl = computed(() => this.directionality?.value === 'rtl');

  constructor() {
    this.ctx.registerTrigger(this.inputElement);
    inject(DestroyRef).onDestroy(() => this.ctx.registerTrigger(null));
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    if (!this.ctx.noPopover() && !this.ctx.open()) {
      this.ctx.setOpen(true);
    }
  }

  protected onClick(): void {
    if (!this.ctx.disabled() && !this.ctx.readonly() && !this.ctx.noPopover()) {
      this.ctx.setOpen(true);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.ctx.disabled() || this.ctx.readonly()) {
      return;
    }

    const atStart = this.inputElement.selectionStart === 0 && this.inputElement.selectionEnd === 0;
    const prevKey = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === 'Backspace' && this.value() === '') {
      if (this.ctx.value().length > 0) {
        event.preventDefault();
        this.ctx.removeLastOption();
      }
      return;
    }

    if (event.key === prevKey && atStart) {
      if (this.ctx.focusLastTag()) {
        event.preventDefault();
      }
      return;
    }

    if (this.ctx.noPopover()) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.ctx.open()) {
          this.ctx.setOpen(true);
        } else {
          this.ctx.moveActiveOption(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!this.ctx.open()) {
          this.ctx.setOpen(true);
        } else {
          this.ctx.moveActiveOption(-1);
        }
        break;
      case 'Enter':
        if (this.ctx.open()) {
          event.preventDefault();
          if (this.ctx.selectActiveOption()) {
            this.value.set('');
          } else {
            this.ctx.setOpen(false);
          }
        } else {
          event.preventDefault();
          this.ctx.setOpen(true);
        }
        break;
      case 'Escape':
        if (this.ctx.open()) {
          event.preventDefault();
          event.stopPropagation();
          this.ctx.setOpen(false);
        }
        break;
    }
  }
}
