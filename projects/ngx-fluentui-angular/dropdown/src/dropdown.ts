import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  type ConnectedPosition,
} from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostAttributeToken,
  Injectable,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormField, type FormValueControl, type ValidationError } from '@angular/forms/signals';
import { FUI_FIELD_CONTEXT } from '@neko3cs/ngx-fluentui-angular/field';
import { FUI_DROPDOWN_HOST, type FuiDropdownHost, FuiOption } from './option';

/** Visual appearance for {@link FuiDropdown}, matching `@fluentui/react-components` v9. */
export type FuiDropdownAppearance = 'outline' | 'underline' | 'filled-darker' | 'filled-lighter';

/** Size variant for {@link FuiDropdown}. */
export type FuiDropdownSize = 'small' | 'medium' | 'large';

/** Per-application deterministic ID generator for dropdown popups / options. */
@Injectable({ providedIn: 'root' })
export class FuiDropdownIdGenerator {
  private nextIndex = 0;

  next(kind: 'listbox' | 'option'): string {
    this.nextIndex += 1;
    return `fui-${kind}-${this.nextIndex}`;
  }
}

const POPUP_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 2 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
];

/**
 * Fluent 2 Dropdown (single select) following `@fluentui/react-components` v9, implementing the
 * Signal Forms `FormValueControl<string>` contract (usable with `[formField]` or `[(value)]`).
 *
 * Declare choices with `<fui-option>` children (static or `@for`). The popup is rendered with
 * `@angular/cdk/overlay`; focus stays on the trigger and the active option is exposed through
 * `aria-activedescendant`. Keyboard behavior follows Fluent 2 (see ADR-003) and is implemented
 * internally rather than delegated to `@angular/aria`.
 *
 * Inside `<fui-field>`, `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`,
 * `aria-required` and `size` are applied to the trigger automatically. Explicit `id` / `aria-*`
 * attributes on `<fui-dropdown>` are forwarded to the trigger (and removed from the host).
 *
 * Prefer static attributes or property bindings (`id`, `[id]`, `[aria-label]`,
 * `[aria-describedby]`, ...) over `[attr.*]` bindings so they merge cleanly with `<fui-field>`.
 */
@Component({
  selector: 'fui-dropdown',
  imports: [CdkOverlayOrigin, CdkConnectedOverlay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './dropdown.css',
  templateUrl: './dropdown.html',
  providers: [{ provide: FUI_DROPDOWN_HOST, useExisting: FuiDropdown }],
  host: {
    class: 'fui-dropdown',
    '[class.fui-dropdown--underline]': "appearance() === 'underline'",
    '[class.fui-dropdown--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-dropdown--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-dropdown--small]': "resolvedSize() === 'small'",
    '[class.fui-dropdown--large]': "resolvedSize() === 'large'",
    '[class.fui-dropdown--disabled]': 'disabled()',
    '[class.fui-dropdown--readonly]': 'readonly()',
    '[class.fui-dropdown--invalid]': 'resolvedInvalid()',
    '[class.fui-dropdown--open]': 'isOpen()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class FuiDropdown implements FormValueControl<string>, FuiDropdownHost {
  private readonly fieldContext = inject(FUI_FIELD_CONTEXT, { optional: true });
  private readonly hasFormField = inject(FormField, { self: true, optional: true }) !== null;
  private readonly ids = inject(FuiDropdownIdGenerator);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly optionList = contentChildren(FuiOption, { descendants: true });

  // Static attributes are read via HostAttributeToken so they stay SSR/hydration safe.
  private readonly staticId = inject(new HostAttributeToken('id'), { optional: true });
  private readonly staticAriaLabel = inject(new HostAttributeToken('aria-label'), {
    optional: true,
  });
  private readonly staticAriaLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });
  private readonly staticAriaDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });

  /** Value of the selected option (two-way bindable; synced by `[formField]`). */
  readonly value = model<string>('');

  /** Visual appearance. Defaults to `'outline'`. */
  readonly appearance = input<FuiDropdownAppearance>('outline');

  /** Size. Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiDropdownSize | undefined>(undefined);

  /** Text shown while no option is selected. */
  readonly placeholder = input<string>('');
  readonly name = input<string>('');

  // Signal Forms state (kept in sync by the `[formField]` directive).
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);

  /** Emitted when focus leaves the control so Signal Forms can mark the field as touched. */
  readonly touch = output<void>();

  /** Explicit `id` for the trigger (also registered with the enclosing `<fui-field>`). */
  readonly idInput = input<string | null | undefined>(undefined, { alias: 'id' });
  readonly ariaLabelInput = input<string | null | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  readonly ariaDescribedByInput = input<string | null | undefined>(undefined, {
    alias: 'aria-describedby',
  });

  protected readonly isOpen = signal(false);
  private readonly activeId = signal<string | null>(null);
  readonly activeOptionId = this.activeId.asReadonly();
  protected readonly listboxId = this.ids.next('listbox');
  protected readonly positions = POPUP_POSITIONS;

  protected readonly selectedOption = computed(
    () => this.optionList().find((o) => o.value() === this.value()) ?? null,
  );
  protected readonly displayText = computed(() => this.selectedOption()?.label() ?? '');
  protected readonly showPlaceholder = computed(
    () => this.value() === '' && this.displayText() === '',
  );

  protected readonly userId = computed<string | null>(
    () => this.idInput() ?? this.staticId ?? null,
  );
  protected readonly resolvedId = computed<string | null>(
    () => this.userId() ?? this.fieldContext?.generatedControlId() ?? null,
  );
  protected readonly resolvedSize = computed<FuiDropdownSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );
  /**
   * With `[formField]`, form-derived invalidity is shown only after the control is touched;
   * standalone `invalid` is reflected as-is.
   */
  protected readonly resolvedInvalid = computed(() => {
    const own = this.hasFormField ? this.invalid() && this.touched() : this.invalid();
    return own || (this.fieldContext?.invalid() ?? false);
  });
  protected readonly resolvedRequired = computed(
    () => this.required() || (this.fieldContext?.required() ?? false),
  );
  protected readonly ariaLabel = computed<string | null>(
    () => this.ariaLabelInput() ?? this.staticAriaLabel ?? null,
  );
  protected readonly resolvedAriaLabelledBy = computed<string | null>(() => {
    const explicit = this.ariaLabelledByInput() ?? this.staticAriaLabelledBy;
    if (explicit) {
      return explicit;
    }
    const labelId = this.fieldContext?.labelId();
    if (labelId && this.resolvedId() !== this.fieldContext?.labelFor()) {
      return labelId;
    }
    return null;
  });
  protected readonly resolvedAriaDescribedBy = computed<string | null>(() => {
    const tokens = new Set<string>();
    for (const source of [
      this.fieldContext?.ariaDescribedBy(),
      this.ariaDescribedByInput() ?? this.staticAriaDescribedBy,
    ]) {
      for (const token of source?.trim().split(/\s+/) ?? []) {
        if (token) {
          tokens.add(token);
        }
      }
    }
    return tokens.size > 0 ? Array.from(tokens).join(' ') : null;
  });

  constructor() {
    if (this.fieldContext) {
      const unregister = this.fieldContext.registerControlId(this.userId);
      inject(DestroyRef).onDestroy(unregister);
    }

    // Close an open popup when the control becomes disabled / readonly.
    effect(() => {
      if (this.disabled() || this.readonly()) {
        untracked(() => this.closePopup(false));
      }
    });

    // Keep the highlighted option visible while navigating with the keyboard.
    afterRenderEffect(() => {
      const id = this.activeId();
      if (this.isOpen() && id) {
        this.optionList()
          .find((o) => o.id === id)
          ?.scrollIntoView();
      }
    });
  }

  /** Focuses the trigger. */
  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }

  // --- FuiDropdownHost -----------------------------------------------------------------------

  nextOptionId(): string {
    return this.ids.next('option');
  }

  selectOption(option: FuiOption): void {
    if (this.disabled() || this.readonly() || option.disabled()) {
      return;
    }
    this.value.set(option.value());
    this.closePopup(true);
  }

  activateOption(option: FuiOption): void {
    this.activeId.set(option.id);
  }

  // --- Interaction ---------------------------------------------------------------------------

  protected onTriggerClick(): void {
    if (this.isOpen()) {
      this.closePopup(false);
    } else {
      this.openPopup();
    }
  }

  protected onTriggerBlur(): void {
    this.closePopup(false);
    this.touch.emit();
  }

  protected onOverlayDetach(): void {
    this.closePopup(false);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.trigger().nativeElement.contains(event.target as Node)) {
      this.closePopup(false);
    }
  }

  protected onTriggerKeyUp(event: KeyboardEvent): void {
    // Prevent the browser from synthesizing a click on Space keyup (we handle it on keydown).
    if (event.key === ' ') {
      event.preventDefault();
    }
  }

  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly() || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (!this.isOpen()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.openPopup();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        this.moveActive(1);
        break;
      case 'ArrowUp':
        this.moveActive(-1);
        break;
      case 'Home':
        this.activeId.set(this.enabledOptions()[0]?.id ?? null);
        break;
      case 'End':
        this.activeId.set(this.enabledOptions().at(-1)?.id ?? null);
        break;
      case 'Enter':
      case ' ': {
        const active = this.enabledOptions().find((o) => o.id === this.activeId());
        if (active) {
          this.selectOption(active);
        } else {
          this.closePopup(true);
        }
        break;
      }
      case 'Escape':
        this.closePopup(true);
        break;
      default:
        // Tab and other keys keep their default behavior (Tab blurs and closes the popup).
        return;
    }
    event.preventDefault();
  }

  private openPopup(): void {
    if (this.disabled() || this.readonly() || this.isOpen()) {
      return;
    }
    const enabled = this.enabledOptions();
    const selected = enabled.find((o) => o.value() === this.value());
    this.activeId.set((selected ?? enabled[0])?.id ?? null);
    this.isOpen.set(true);
  }

  private closePopup(restoreFocus: boolean): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.activeId.set(null);
    if (restoreFocus) {
      this.focus();
    }
  }

  private enabledOptions(): FuiOption[] {
    return this.optionList().filter((o) => !o.disabled());
  }

  private moveActive(delta: 1 | -1): void {
    const enabled = this.enabledOptions();
    if (enabled.length === 0) {
      return;
    }
    const current = enabled.findIndex((o) => o.id === this.activeId());
    const next =
      current === -1
        ? delta === 1
          ? 0
          : enabled.length - 1
        : Math.min(enabled.length - 1, Math.max(0, current + delta));
    this.activeId.set(enabled[next].id);
  }
}
