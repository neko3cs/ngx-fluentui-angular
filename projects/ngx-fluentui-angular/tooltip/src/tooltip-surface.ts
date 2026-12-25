import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  computed,
  inject,
} from '@angular/core';
import type { FuiTooltip } from './tooltip';
import { FUI_TOOLTIP } from './tooltip-token';

/** Popup of {@link FuiTooltip}. @internal */
@Component({
  selector: 'fui-tooltip-surface',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../core/src/arrow.css', './tooltip.css'],
  templateUrl: './tooltip-surface.html',
  host: {
    class: 'fui-tooltip',
    role: 'tooltip',
    '[id]': 'tooltip.surfaceId',
    '[class.fui-tooltip--inverted]': "tooltip.appearance() === 'inverted'",
    '(pointerenter)': 'tooltip.keepOpen()',
    '(pointerleave)': 'tooltip.scheduleHide()',
  },
})
export class FuiTooltipSurface {
  protected readonly tooltip: FuiTooltip = inject(FUI_TOOLTIP);
  protected readonly text = computed(() => {
    const content = this.tooltip.content();
    return typeof content === 'string' ? content : null;
  });
  protected readonly template = computed(() => {
    const content = this.tooltip.content();
    return content instanceof TemplateRef ? content : null;
  });
}
