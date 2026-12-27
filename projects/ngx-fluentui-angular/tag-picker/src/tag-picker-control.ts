import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

/**
 * Input wrapper and overlay anchor inside {@link FuiTagPicker}.
 */
@Component({
  selector: 'fui-tag-picker-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker-control.html',
  host: {
    class: 'fui-tag-picker-control',
    '[class.fui-tag-picker-control--underline]': "appearance() === 'underline'",
    '[class.fui-tag-picker-control--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-tag-picker-control--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-tag-picker-control--large]': "size() === 'large'",
    '[class.fui-tag-picker-control--extra-large]': "size() === 'extra-large'",
    '[class.fui-tag-picker-control--disabled]': 'disabled()',
    '[class.fui-tag-picker-control--invalid]': 'invalid()',
    '(click)': 'onControlClick($event)',
  },
})
export class FuiTagPickerControl {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);

  protected readonly appearance = this.ctx.appearance;
  protected readonly size = this.ctx.size;
  protected readonly disabled = this.ctx.disabled;
  protected readonly invalid = this.ctx.invalid;
  protected readonly noPopover = this.ctx.noPopover;

  constructor() {
    this.ctx.registerControlOrigin(this.elementRef);
    inject(DestroyRef).onDestroy(() => this.ctx.registerControlOrigin(null));
  }

  protected onControlClick(event: MouseEvent): void {
    if (this.disabled() || this.ctx.readonly()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, input')) {
      return;
    }
    this.ctx.focusTrigger();
    this.ctx.setOpen(true);
  }

  protected onExpandMouseDown(event: MouseEvent): void {
    event.preventDefault();
  }

  protected onExpandClick(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.ctx.readonly()) {
      return;
    }
    this.ctx.focusTrigger();
    this.ctx.setOpen(!this.ctx.open());
  }
}
