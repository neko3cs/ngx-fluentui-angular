import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FuiLabel,
  type FuiLabelSize,
  type FuiLabelWeight,
} from '@neko3cs/ngx-fluentui-angular/label';
import { FuiInfoButton } from './info-button';
import { FuiInfoContent } from './info-content';

/**
 * Fluent 2 InfoLabel following `@fluentui/react-infolabel` v9.
 *
 * Combines a {@link FuiLabel} with an accessible {@link FuiInfoButton} popover. When `info` or
 * `<ng-template fuiInfoContent>` is provided, the info button is named by both the label text and
 * `infoButtonLabel` via `aria-labelledby`, and the host links to the open note via `aria-owns`.
 */
@Component({
  selector: 'fui-info-label',
  imports: [FuiLabel, FuiInfoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './info-label.css',
  templateUrl: './info-label.html',
  host: {
    class: 'fui-info-label',
    '[attr.aria-owns]': 'open() && hasInfo() ? infoId : null',
    '[attr.for]': 'null',
  },
})
export class FuiInfoLabel {
  private readonly ids = inject(FuiIdGenerator);
  private readonly baseId = this.ids.next('fui-info-label');
  private readonly staticFor = inject(new HostAttributeToken('for'), { optional: true });

  protected readonly infoContent = contentChild(FuiInfoContent);

  protected readonly labelId = `${this.baseId}__label`;
  protected readonly buttonId = `${this.baseId}__info-button`;
  protected readonly infoId = `${this.baseId}__info`;

  /** Plain text shown in the info popover. Omit (along with `fuiInfoContent`) to hide the button. */
  readonly info = input<string | undefined>(undefined);

  /** Size of both the label and the info button. Defaults to `'medium'`. */
  readonly size = input<FuiLabelSize>('medium');

  /** Font weight of the label. Defaults to `'regular'`. */
  readonly weight = input<FuiLabelWeight>('regular');

  /** Shows a required indicator (`*`) after the label. */
  readonly required = input(false, { transform: booleanAttribute });

  /** Renders the label as disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Renders the popover inline directly after the info button when the Popover API is supported.
   * Defaults to `true`.
   */
  readonly inline = input(true, { transform: booleanAttribute });

  /** Target form control ID forwarded to the inner `<label for="...">`. */
  readonly htmlForInput = input<string | null | undefined>(undefined, { alias: 'for' });

  /** Accessible label suffix for the info button. Defaults to `'Information'`. */
  readonly infoButtonLabel = input<string>('Information');

  /** Whether the info popover is open (two-way bindable). */
  readonly open = model(false);

  protected readonly resolvedFor = computed(() => this.htmlForInput() ?? this.staticFor ?? null);
  protected readonly hasInfo = computed(() => {
    const text = this.info();
    return this.infoContent() !== undefined || (text !== undefined && text !== '');
  });
  protected readonly buttonAriaLabelledBy = `${this.labelId} ${this.buttonId}`;
}
