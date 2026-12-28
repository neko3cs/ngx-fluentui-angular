import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  booleanAttribute,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';

/** Color variant for {@link FuiDivider}, matching `@fluentui/react-components` v9. */
export type FuiDividerAppearance = 'default' | 'subtle' | 'brand' | 'strong';

/** Position of the content within the divider. */
export type FuiDividerAlignContent = 'start' | 'center' | 'end';

/**
 * Fluent 2 Divider following `@fluentui/react-components` v9. Projected content is shown on the
 * line and names the separator.
 */
@Component({
  selector: 'fui-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './divider.css',
  templateUrl: './divider.html',
  host: {
    class: 'fui-divider',
    role: 'separator',
    '[class.fui-divider--subtle]': "appearance() === 'subtle'",
    '[class.fui-divider--brand]': "appearance() === 'brand'",
    '[class.fui-divider--strong]': "appearance() === 'strong'",
    '[class.fui-divider--start]': "alignContent() === 'start'",
    '[class.fui-divider--end]': "alignContent() === 'end'",
    '[class.fui-divider--inset]': 'inset()',
    '[class.fui-divider--vertical]': 'vertical()',
    '[class.fui-divider--has-content]': 'hasContent()',
    '[attr.aria-orientation]': "vertical() ? 'vertical' : 'horizontal'",
    '[attr.aria-labelledby]': 'hasContent() ? contentId : null',
  },
})
export class FuiDivider {
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  protected readonly contentId = inject(FuiIdGenerator).next('divider');
  protected readonly hasContent = signal(false);

  /** Color. Defaults to `'default'`. */
  readonly appearance = input<FuiDividerAppearance>('default');

  /** Content position. Defaults to `'center'`. */
  readonly alignContent = input<FuiDividerAlignContent>('center');

  /** Adds a gap on both ends of the line. */
  readonly inset = input(false, { transform: booleanAttribute });

  /** Draws a vertical line. */
  readonly vertical = input(false, { transform: booleanAttribute });

  constructor() {
    afterEveryRender({
      read: () => this.hasContent.set(this.content().nativeElement.textContent.trim() !== ''),
    });
  }
}
