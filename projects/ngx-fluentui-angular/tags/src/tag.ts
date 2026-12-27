import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  output,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_TAG_GROUP_CONTEXT,
  type FuiTagAppearance,
  FuiTagIcon,
  FuiTagMedia,
  FuiTagSecondaryText,
  type FuiTagShape,
  type FuiTagSize,
} from './tag-context';

const optionalBoolean = (value: unknown): boolean | undefined =>
  value == null ? undefined : booleanAttribute(value);

/**
 * Fluent 2 Tag following `@fluentui/react-tags` v9.
 *
 * Supports `filled` / `outline` / `brand` appearances, `medium` / `small` / `extra-small` sizes,
 * `rounded` / `circular` shapes, `[fuiTagMedia]` / `[fuiTagIcon]` / `[fuiTagSecondaryText]` slots,
 * and `dismissible` behavior (click or `Delete` / `Backspace`).
 */
@Component({
  selector: 'fui-tag',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tags.css',
  templateUrl: './tag.html',
  host: {
    class: 'fui-tag',
  },
})
export class FuiTag {
  private readonly ids = inject(FuiIdGenerator);
  private readonly defaultValue = this.ids.next('fui-tag');
  private readonly group = inject(FUI_TAG_GROUP_CONTEXT, { optional: true });

  private readonly mediaSlot = contentChild(FuiTagMedia);
  private readonly iconSlot = contentChild(FuiTagIcon);
  private readonly secondaryTextSlot = contentChild(FuiTagSecondaryText);

  /** Identifier emitted on dismiss or matched against `TagGroup.selectedValues`. */
  readonly value = input<string | undefined>(undefined);

  /** Visual appearance. Falls back to enclosing {@link FuiTagGroup}, then `'filled'`. */
  readonly appearance = input<FuiTagAppearance | undefined>(undefined);

  /** Size. Falls back to enclosing {@link FuiTagGroup}, then `'medium'`. */
  readonly size = input<FuiTagSize | undefined>(undefined);

  /** Corner shape. Defaults to `'rounded'`. */
  readonly shape = input<FuiTagShape>('rounded');

  /** Whether clicking or pressing Delete/Backspace dismisses this tag. */
  readonly dismissible = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  /** Selected state (also reflects `TagGroup.selectedValues`). */
  readonly selected = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  /** Disables interaction on this tag. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Accessible suffix or title for dismissible tags. */
  readonly dismissLabel = input<string>('Remove');

  /** Emitted with the tag's `value` when dismissed. */
  readonly dismiss = output<string>();

  protected readonly resolvedValue = computed(() => this.value() ?? this.defaultValue);
  protected readonly resolvedAppearance = computed<FuiTagAppearance>(
    () => this.appearance() ?? this.group?.appearance() ?? 'filled',
  );
  protected readonly resolvedSize = computed<FuiTagSize>(
    () => this.size() ?? this.group?.size() ?? 'medium',
  );
  protected readonly resolvedDismissible = computed(
    () => this.dismissible() ?? this.group?.dismissible() ?? false,
  );
  protected readonly resolvedDisabled = computed(
    () => this.disabled() || (this.group?.disabled() ?? false),
  );
  protected readonly resolvedSelected = computed(() => {
    const explicit = this.selected();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.group?.selectedValues().includes(this.resolvedValue()) ?? false;
  });
  protected readonly isListboxOption = computed(() => this.group?.role() === 'listbox');
  protected readonly hasLeadingMedia = computed(
    () => this.mediaSlot() !== undefined || this.iconSlot() !== undefined,
  );
  protected readonly hasSecondaryText = computed(() => this.secondaryTextSlot() !== undefined);

  protected onButtonClick(event: MouseEvent): void {
    if (this.resolvedDisabled() || !this.resolvedDismissible()) {
      return;
    }
    this.triggerDismiss(event.currentTarget as HTMLElement);
  }

  protected onButtonKeyDown(event: KeyboardEvent): void {
    if (this.resolvedDisabled() || !this.resolvedDismissible()) {
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.triggerDismiss(event.currentTarget as HTMLElement);
    }
  }

  private triggerDismiss(source: HTMLElement): void {
    const val = this.resolvedValue();
    this.dismiss.emit(val);
    this.group?.requestDismiss(val, source);
  }
}
