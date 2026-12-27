import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import {
  FUI_INTERACTION_TAG_CONTEXT,
  FuiTagIcon,
  FuiTagMedia,
  FuiTagSecondaryText,
} from './tag-context';

/**
 * Primary action button inside {@link FuiInteractionTag}.
 * Apply to a native `<button>`: `<button fuiInteractionTagPrimary>Tag</button>`.
 */
@Component({
  selector: 'button[fuiInteractionTagPrimary]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tags.css',
  templateUrl: './interaction-tag-primary.html',
  host: {
    class: 'fui-tag__surface fui-interaction-tag-primary',
    '[attr.type]': 'type()',
    '[attr.id]': 'primaryId',
    '[attr.aria-pressed]': "selectable() ? (selected() ? 'true' : 'false') : null",
    '[disabled]': 'disabled()',
    '[class.fui-tag__surface--outline]': "appearance() === 'outline'",
    '[class.fui-tag__surface--brand]': "appearance() === 'brand'",
    '[class.fui-tag__surface--small]': "size() === 'small'",
    '[class.fui-tag__surface--extra-small]': "size() === 'extra-small'",
    '[class.fui-tag__surface--circular]': "shape() === 'circular'",
    '[class.fui-tag__surface--selected]': 'selected()',
    '[class.fui-tag__surface--disabled]': 'disabled()',
    '[class.fui-tag__surface--has-media]': 'hasLeadingMedia()',
    '[class.fui-tag__surface--has-secondary]': 'hasSecondaryText()',
    '[class.fui-interaction-tag-primary--has-secondary-action]': 'hasSecondaryAction()',
    '(click)': 'onClick()',
  },
})
export class FuiInteractionTagPrimary {
  private readonly ctx = inject(FUI_INTERACTION_TAG_CONTEXT);
  private readonly mediaSlot = contentChild(FuiTagMedia);
  private readonly iconSlot = contentChild(FuiTagIcon);
  private readonly secondaryTextSlot = contentChild(FuiTagSecondaryText);

  /** Button type attribute. Defaults to `'button'`. */
  readonly type = input<string>('button');

  protected readonly primaryId = this.ctx.primaryId;
  protected readonly appearance = this.ctx.appearance;
  protected readonly size = this.ctx.size;
  protected readonly shape = this.ctx.shape;
  protected readonly disabled = this.ctx.disabled;
  protected readonly selected = this.ctx.selected;
  protected readonly selectable = this.ctx.selectable;
  protected readonly hasSecondaryAction = this.ctx.hasSecondary;

  protected readonly hasLeadingMedia = computed(
    () => this.mediaSlot() !== undefined || this.iconSlot() !== undefined,
  );
  protected readonly hasSecondaryText = computed(() => this.secondaryTextSlot() !== undefined);

  protected onClick(): void {
    if (!this.disabled()) {
      this.ctx.toggleSelection();
    }
  }
}
