import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_INTERACTION_TAG_CONTEXT,
  FUI_TAG_GROUP_CONTEXT,
  type FuiInteractionTagContext,
  type FuiTagAppearance,
  type FuiTagShape,
  type FuiTagSize,
} from './tag-context';
import { FuiInteractionTagSecondary } from './interaction-tag-secondary';

const optionalBoolean = (value: unknown): boolean | undefined =>
  value == null ? undefined : booleanAttribute(value);

/**
 * Fluent 2 InteractionTag following `@fluentui/react-tags` v9.
 *
 * Groups a primary action (`button[fuiInteractionTagPrimary]`) and an optional secondary dismiss
 * action (`button[fuiInteractionTagSecondary]`) so both actions can be operated independently.
 */
@Component({
  selector: 'fui-interaction-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tags.css',
  templateUrl: './interaction-tag.html',
  providers: [
    {
      provide: FUI_INTERACTION_TAG_CONTEXT,
      useFactory: (): FuiInteractionTagContext => {
        const tag = inject(FuiInteractionTag);
        return {
          value: tag.resolvedValue,
          appearance: tag.resolvedAppearance,
          size: tag.resolvedSize,
          shape: tag.shape,
          disabled: tag.resolvedDisabled,
          selected: tag.resolvedSelected,
          selectable: tag.isSelectable,
          primaryId: tag.primaryId,
          hasSecondary: tag.hasSecondary,
          requestDismiss: (el) => tag.requestDismiss(el),
          toggleSelection: () => tag.toggleSelection(),
        };
      },
    },
  ],
  host: {
    class: 'fui-interaction-tag',
    '[class.fui-interaction-tag--disabled]': 'resolvedDisabled()',
    '[class.fui-interaction-tag--selected]': 'resolvedSelected()',
  },
})
export class FuiInteractionTag {
  private readonly ids = inject(FuiIdGenerator);
  private readonly baseId = this.ids.next('fui-interaction-tag');
  private readonly group = inject(FUI_TAG_GROUP_CONTEXT, { optional: true });
  private readonly secondary = contentChild(forwardRef(() => FuiInteractionTagSecondary));

  /** @internal */
  readonly primaryId = `${this.baseId}__primary`;

  /** Identifier emitted on dismiss or matched against `TagGroup.selectedValues`. */
  readonly value = input<string | undefined>(undefined);

  /** Visual appearance. Falls back to enclosing {@link FuiTagGroup}, then `'filled'`. */
  readonly appearance = input<FuiTagAppearance | undefined>(undefined);

  /** Size. Falls back to enclosing {@link FuiTagGroup}, then `'medium'`. */
  readonly size = input<FuiTagSize | undefined>(undefined);

  /** Corner shape. Defaults to `'rounded'`. */
  readonly shape = input<FuiTagShape>('rounded');

  /** Selected state (also reflects `TagGroup.selectedValues`). */
  readonly selected = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBoolean,
  });

  /** Disables both primary and secondary actions. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Emitted with the tag's `value` when dismissed via `FuiInteractionTagSecondary`. */
  readonly dismiss = output<string>();

  /** @internal */
  readonly resolvedValue = computed(() => this.value() ?? this.baseId);
  /** @internal */
  readonly resolvedAppearance = computed<FuiTagAppearance>(
    () => this.appearance() ?? this.group?.appearance() ?? 'filled',
  );
  /** @internal */
  readonly resolvedSize = computed<FuiTagSize>(() => this.size() ?? this.group?.size() ?? 'medium');
  /** @internal */
  readonly resolvedDisabled = computed(() => this.disabled() || (this.group?.disabled() ?? false));
  /** @internal */
  readonly resolvedSelected = computed(() => {
    const explicit = this.selected();
    if (explicit !== undefined) {
      return explicit;
    }
    return this.group?.selectedValues().includes(this.resolvedValue()) ?? false;
  });
  /** @internal */
  readonly isSelectable = computed(() => this.group?.selectable() ?? false);
  /** @internal */
  readonly hasSecondary = computed(() => this.secondary() !== undefined);

  /** @internal */
  requestDismiss(sourceElement: HTMLElement): void {
    if (this.resolvedDisabled()) {
      return;
    }
    const val = this.resolvedValue();
    this.dismiss.emit(val);
    this.group?.requestDismiss(val, sourceElement);
  }

  /** @internal */
  toggleSelection(): void {
    if (this.resolvedDisabled()) {
      return;
    }
    this.group?.toggleSelection(this.resolvedValue());
  }
}
