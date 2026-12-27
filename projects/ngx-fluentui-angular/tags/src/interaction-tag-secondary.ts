import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { FUI_INTERACTION_TAG_CONTEXT } from './tag-context';

/**
 * Secondary (dismiss) action button inside {@link FuiInteractionTag}.
 * Apply to a native `<button>`: `<button fuiInteractionTagSecondary aria-label="Remove"></button>`.
 */
@Component({
  selector: 'button[fuiInteractionTagSecondary]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tags.css',
  templateUrl: './interaction-tag-secondary.html',
  host: {
    class: 'fui-interaction-tag-secondary',
    '[attr.type]': 'type()',
    '[attr.id]': 'secondaryId',
    '[attr.aria-label]': 'resolvedAriaLabel()',
    '[attr.aria-labelledby]': 'ariaLabelledBy',
    '[disabled]': 'disabled()',
    '[class.fui-interaction-tag-secondary--outline]': "appearance() === 'outline'",
    '[class.fui-interaction-tag-secondary--brand]': "appearance() === 'brand'",
    '[class.fui-interaction-tag-secondary--small]': "size() === 'small'",
    '[class.fui-interaction-tag-secondary--extra-small]': "size() === 'extra-small'",
    '[class.fui-interaction-tag-secondary--circular]': "shape() === 'circular'",
    '[class.fui-interaction-tag-secondary--selected]': 'selected()',
    '[class.fui-interaction-tag-secondary--disabled]': 'disabled()',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiInteractionTagSecondary {
  private readonly ids = inject(FuiIdGenerator);
  private readonly ctx = inject(FUI_INTERACTION_TAG_CONTEXT);
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });

  protected readonly secondaryId = this.ids.next('fui-interaction-tag-secondary');
  protected readonly ariaLabelledBy = `${this.ctx.primaryId} ${this.secondaryId}`;

  /** Button type attribute. Defaults to `'button'`. */
  readonly type = input<string>('button');

  /** Accessible label for the secondary action. Defaults to `'Remove'`. */
  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });

  protected readonly appearance = this.ctx.appearance;
  protected readonly size = this.ctx.size;
  protected readonly shape = this.ctx.shape;
  protected readonly disabled = this.ctx.disabled;
  protected readonly selected = this.ctx.selected;

  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabelInput() ?? this.staticAriaLabel ?? 'Remove',
  );

  protected onClick(event: MouseEvent): void {
    if (!this.disabled() && !event.defaultPrevented) {
      this.ctx.requestDismiss(event.currentTarget as HTMLElement);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (
      !this.disabled() &&
      !event.defaultPrevented &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      this.ctx.requestDismiss(event.currentTarget as HTMLElement);
    }
  }
}
