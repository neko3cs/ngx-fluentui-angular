import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  TemplateRef,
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
  FuiPopover,
  type FuiPopoverSize,
  FuiPopoverSurface,
  FuiPopoverTrigger,
} from '@neko3cs/ngx-fluentui-angular/popover';
import { FuiInfoContent } from './info-content';

/** Size variant for {@link FuiInfoButton}, matching `@fluentui/react-infolabel` v9. */
export type FuiInfoButtonSize = 'small' | 'medium' | 'large';

/**
 * Fluent 2 InfoButton following `@fluentui/react-infolabel` v9.
 *
 * Displays an info icon button that opens a {@link FuiPopover} with contextual information from
 * `[info]` or `<ng-template fuiInfoContent>`. Pressing `Escape` or clicking outside closes the
 * popover and restores focus to the trigger button.
 */
@Component({
  selector: 'fui-info-button',
  imports: [FuiPopover, FuiPopoverSurface, FuiPopoverTrigger, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './info-button.css',
  templateUrl: './info-button.html',
  host: {
    class: 'fui-info-button',
    '[class.fui-info-button--small]': "size() === 'small'",
    '[class.fui-info-button--large]': "size() === 'large'",
    '[class.fui-info-button--open]': 'open()',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
  },
})
export class FuiInfoButton {
  private readonly ids = inject(FuiIdGenerator);
  private readonly defaultId = this.ids.next('fui-info-button');
  private readonly defaultInfoId = `${this.defaultId}__info`;

  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  private readonly staticAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });

  private readonly projectedContent = contentChild(FuiInfoContent);

  /** Plain text shown inside the info popover. Ignored when a template is provided. */
  readonly info = input<string | undefined>(undefined);

  /** Optional template passed programmatically (used by {@link FuiInfoLabel}). */
  readonly infoTemplate = input<TemplateRef<unknown> | null>(null);

  /** Size of the icon button and popover text. Defaults to `'medium'`. */
  readonly size = input<FuiInfoButtonSize>('medium');

  /**
   * Renders the popover inline directly after the trigger when the Popover API is supported.
   * Defaults to `true` (matching `@fluentui/react-infolabel` v9).
   */
  readonly inline = input(true, { transform: booleanAttribute });

  /** Whether the info popover is open (two-way bindable). */
  readonly open = model(false);

  /** Explicit `id` for the inner `<button>`. */
  readonly buttonId = input<string | null>(null);

  /** Explicit `id` for the popover note container (referenced by `aria-owns` on {@link FuiInfoLabel}). */
  readonly infoId = input<string | null>(null);

  /** Accessible label for the inner `<button>`. Defaults to `'Information'`. */
  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-labelledby',
  });

  protected readonly resolvedButtonId = computed(() => this.buttonId() ?? this.defaultId);
  protected readonly resolvedInfoId = computed(() => this.infoId() ?? this.defaultInfoId);
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabelInput() ?? this.staticAriaLabel ?? 'Information',
  );
  protected readonly resolvedAriaLabelledBy = computed(
    () => this.ariaLabelledByInput() ?? this.staticAriaLabelledBy ?? null,
  );
  protected readonly resolvedTemplate = computed<TemplateRef<unknown> | null>(
    () => this.infoTemplate() ?? this.projectedContent()?.template ?? null,
  );
  protected readonly popoverSize = computed<FuiPopoverSize>(() =>
    this.size() === 'large' ? 'medium' : 'small',
  );
}
