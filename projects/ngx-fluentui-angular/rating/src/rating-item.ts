import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FUI_RATING_CONTEXT } from './rating-context';

/**
 * Single star/icon item rendered inside {@link FuiRating} or {@link FuiRatingDisplay}.
 */
@Component({
  selector: 'fui-rating-item',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './rating-item.css',
  templateUrl: './rating-item.html',
  host: {
    class: 'fui-rating-item',
    '[class.fui-rating-item--small]': "size() === 'small'",
    '[class.fui-rating-item--medium]': "size() === 'medium'",
    '[class.fui-rating-item--large]': "size() === 'large'",
    '[class.fui-rating-item--extra-large]': "size() === 'extra-large'",
    '[class.fui-rating-item--disabled]': 'disabled()',
    '[class.fui-rating-item--readonly]': 'readonly()',
    '[attr.aria-hidden]': "interactive ? null : 'true'",
  },
})
export class FuiRatingItem {
  private readonly ctx = inject(FUI_RATING_CONTEXT);

  /** 1-based integer value represented by this item. */
  readonly value = input.required<number, unknown>({ transform: numberAttribute });

  protected readonly interactive = this.ctx.interactive;
  protected readonly name = this.ctx.name;
  protected readonly step = this.ctx.step;
  protected readonly size = this.ctx.size;
  protected readonly color = this.ctx.color;
  protected readonly disabled = this.ctx.disabled;
  protected readonly readonly = this.ctx.readonly;
  protected readonly iconFilledTemplate = this.ctx.iconFilledTemplate;
  protected readonly iconOutlineTemplate = this.ctx.iconOutlineTemplate;

  protected readonly roundedValue = computed(() => Math.round((this.ctx.value() || 0) * 2) / 2);
  protected readonly displayedValue = computed(
    () => this.ctx.hoveredValue() ?? this.roundedValue(),
  );
  protected readonly appearance = computed<'outline' | 'filled'>(() =>
    this.interactive ? 'outline' : 'filled',
  );

  protected readonly iconFillWidth = computed<0 | 0.5 | 1>(() => {
    const itemValue = this.value();
    const displayed = this.displayedValue();
    if (this.ctx.compact() || displayed >= itemValue) {
      return 1;
    }
    if (displayed >= itemValue - 0.5) {
      return 0.5;
    }
    return 0;
  });

  protected readonly halfValue = computed(() => this.value() - 0.5);
  protected readonly showHalfInput = computed(() => this.interactive && this.step() === 0.5);
  protected readonly halfChecked = computed(() => this.roundedValue() === this.halfValue());
  protected readonly fullChecked = computed(() => this.roundedValue() === this.value());
  protected readonly halfLabel = computed(() => this.ctx.itemLabel()(this.halfValue()));
  protected readonly fullLabel = computed(() => this.ctx.itemLabel()(this.value()));

  protected onSelect(nextValue: number, event: Event): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
      // Keep the native checked state aligned with the model when readonly.
      const inputEl = event.target as HTMLInputElement;
      inputEl.checked = this.roundedValue() === nextValue;
      return;
    }
    this.ctx.selectValue(nextValue);
  }

  protected onRadioClick(event: Event): void {
    if (this.disabled() || this.readonly()) {
      event.preventDefault();
    }
  }

  protected onHover(hovered: number): void {
    if (!this.disabled() && !this.readonly()) {
      this.ctx.setHoveredValue(hovered);
    }
  }
}
