import { Directionality } from '@angular/cdk/bidi';
import { DestroyRef, Directive, ElementRef, computed, inject, input } from '@angular/core';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

/**
 * Button trigger alternative to {@link FuiTagPickerInput} inside {@link FuiTagPickerControl}.
 * Apply to a native `<button>`: `<button fuiTagPickerButton>Select tags</button>`.
 */
@Directive({
  selector: 'button[fuiTagPickerButton]',
  host: {
    class: 'fui-tag-picker-button',
    role: 'combobox',
    '[attr.type]': 'type()',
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
    '(click)': 'onClick()',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTagPickerButton {
  private readonly buttonElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);
  private readonly directionality = inject(Directionality, { optional: true });

  /** Button type attribute. Defaults to `'button'`. */
  readonly type = input<string>('button');

  protected readonly isRtl = computed(() => this.directionality?.value === 'rtl');

  constructor() {
    this.ctx.registerTrigger(this.buttonElement);
    inject(DestroyRef).onDestroy(() => this.ctx.registerTrigger(null));
  }

  protected onClick(): void {
    if (!this.ctx.disabled() && !this.ctx.readonly() && !this.ctx.noPopover()) {
      this.ctx.setOpen(!this.ctx.open());
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.ctx.disabled() || this.ctx.readonly()) {
      return;
    }
    const prevKey = this.isRtl() ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === 'Backspace' && this.ctx.value().length > 0) {
      event.preventDefault();
      this.ctx.removeLastOption();
      return;
    }

    if (event.key === prevKey) {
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
      case ' ':
        if (this.ctx.open()) {
          event.preventDefault();
          if (!this.ctx.selectActiveOption()) {
            this.ctx.setOpen(false);
          }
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
