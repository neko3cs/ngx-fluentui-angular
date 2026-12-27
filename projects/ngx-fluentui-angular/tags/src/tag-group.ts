import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import {
  FUI_TAG_GROUP_CONTEXT,
  type FuiTagAppearance,
  type FuiTagGroupContext,
  type FuiTagGroupRole,
  type FuiTagSize,
} from './tag-context';

const FOCUSABLE_TAG_SELECTOR =
  'button.fui-tag__surface:not(:disabled), button.fui-interaction-tag-primary:not(:disabled), button.fui-interaction-tag-secondary:not(:disabled)';

/**
 * Fluent 2 TagGroup following `@fluentui/react-tags` v9.
 *
 * Coordinates shared `appearance`, `size`, `disabled`, `dismissible`, selection (`selectedValues`),
 * keyboard arrow navigation, and focus restoration to a neighboring tag after dismissal.
 */
@Component({
  selector: 'fui-tag-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tags.css',
  templateUrl: './tag-group.html',
  providers: [
    {
      provide: FUI_TAG_GROUP_CONTEXT,
      useFactory: (): FuiTagGroupContext => {
        const group = inject(FuiTagGroup);
        return {
          appearance: group.appearance,
          size: group.size,
          role: group.role,
          disabled: group.disabled,
          dismissible: group.dismissible,
          selectable: group.isSelectable,
          selectedValues: group.selectedValues,
          requestDismiss: (value, sourceEl) => group.requestDismiss(value, sourceEl),
          toggleSelection: (value) => group.toggleSelection(value),
        };
      },
    },
  ],
  host: {
    class: 'fui-tag-group',
    '[class.fui-tag-group--small]': "size() === 'small'",
    '[class.fui-tag-group--extra-small]': "size() === 'extra-small'",
    '[attr.role]': 'role()',
    '[attr.aria-disabled]': "disabled() ? 'true' : null",
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTagGroup {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly directionality = inject(Directionality, { optional: true });

  /** Default appearance inherited by child tags. Defaults to `'filled'`. */
  readonly appearance = input<FuiTagAppearance>('filled');

  /** Default size inherited by child tags. Defaults to `'medium'`. */
  readonly size = input<FuiTagSize>('medium');

  /** ARIA role of the group (`'toolbar'` or `'listbox'`). Defaults to `'toolbar'`. */
  readonly role = input<FuiTagGroupRole>('toolbar');

  /** Disables all child tags in the group. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Makes child `<fui-tag>` items dismissible by default. */
  readonly dismissible = input(false, { transform: booleanAttribute });

  /** Enables toggling values in `selectedValues` when primary tag buttons are clicked. */
  readonly selectable = input(false, { transform: booleanAttribute });

  /** Selected tag values (two-way bindable). */
  readonly selectedValues = model<readonly string[]>([]);

  /** Emitted with the tag's `value` when a tag is dismissed. */
  readonly dismiss = output<string>();

  /** @internal */
  readonly isSelectable = computed(() => this.selectable() || this.role() === 'listbox');

  /** @internal */
  requestDismiss(value: string, sourceElement: HTMLElement): void {
    if (this.disabled()) {
      return;
    }
    const nextFocusTarget = this.findNeighborAfterDismiss(sourceElement);
    this.dismiss.emit(value);
    if (nextFocusTarget && nextFocusTarget.isConnected) {
      nextFocusTarget.focus();
    }
  }

  /** @internal */
  toggleSelection(value: string): void {
    if (this.disabled() || !this.isSelectable()) {
      return;
    }
    const current = this.selectedValues();
    if (current.includes(value)) {
      this.selectedValues.set(current.filter((item) => item !== value));
    } else {
      this.selectedValues.set([...current, value]);
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (!target) {
      return;
    }
    const focusables = this.focusableElements();
    const index = focusables.indexOf(target);
    if (index === -1 || focusables.length === 0) {
      return;
    }

    const isRtl = this.directionality?.value === 'rtl';
    const len = focusables.length;
    let nextIndex = -1;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + (isRtl ? -1 : 1) + len) % len;
        break;
      case 'ArrowLeft':
        nextIndex = (index + (isRtl ? 1 : -1) + len) % len;
        break;
      case 'ArrowDown':
        nextIndex = (index + 1) % len;
        break;
      case 'ArrowUp':
        nextIndex = (index - 1 + len) % len;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = len - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    focusables[nextIndex]?.focus();
  }

  private findNeighborAfterDismiss(sourceElement: HTMLElement): HTMLElement | null {
    const focusables = this.focusableElements();
    const currentTagRoot = sourceElement.closest('fui-tag, fui-interaction-tag');
    const sourceIndex = focusables.indexOf(sourceElement);
    if (sourceIndex === -1) {
      return null;
    }

    for (let i = sourceIndex + 1; i < focusables.length; i++) {
      if (focusables[i].closest('fui-tag, fui-interaction-tag') !== currentTagRoot) {
        return focusables[i];
      }
    }
    for (let i = sourceIndex - 1; i >= 0; i--) {
      if (focusables[i].closest('fui-tag, fui-interaction-tag') !== currentTagRoot) {
        return focusables[i];
      }
    }
    return null;
  }

  private focusableElements(): HTMLElement[] {
    return Array.from(this.hostElement.querySelectorAll<HTMLElement>(FOCUSABLE_TAG_SELECTOR));
  }
}
