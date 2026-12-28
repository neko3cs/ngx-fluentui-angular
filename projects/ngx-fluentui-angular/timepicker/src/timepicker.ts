import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import {
  FuiIdGenerator,
  getConnectedPositions,
  injectPopupLocation,
} from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import {
  type FuiFormatDateToTimeString,
  type FuiParseTimeStringToDate,
  type FuiTimeOption,
  type FuiTimePickerErrorType,
  type FuiTimePickerHourCycle,
  type FuiTimeSelectionData,
  defaultFormatDateToTimeString,
  defaultParseTimeStringToDate,
} from './time-utils';

/** Options skipped by PageUp / PageDown. */
const PAGE_SIZE = 10;

/**
 * Fluent 2 TimePicker following `@fluentui/react-timepicker-compat`: a text field with a list of
 * times, implementing the Signal Forms `FormValueControl<Date | null>` contract.
 *
 * The times are those from `startHour` up to but not including `endHour`, on the day of
 * `dateAnchor`, `value` or today. With `freeform`, other typed times are parsed on Enter or when
 * the focus leaves; text that cannot be used keeps the current `value` and marks the field invalid.
 */
@Component({
  selector: 'fui-timepicker',
  imports: [CdkConnectedOverlay, FluentOverlayTheme],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../input/src/input.css', './timepicker.css'],
  templateUrl: './timepicker.html',
  hostDirectives: [CdkOverlayOrigin],
  host: {
    class: 'fui-input fui-timepicker',
    '[class.fui-input--underline]': "appearance() === 'underline'",
    '[class.fui-input--filled-darker]': "appearance() === 'filled-darker'",
    '[class.fui-input--filled-lighter]': "appearance() === 'filled-lighter'",
    '[class.fui-input--small]': "resolvedSize() === 'small'",
    '[class.fui-input--large]': "resolvedSize() === 'large'",
    '[class.fui-input--disabled]': 'disabled()',
    '[class.fui-input--readonly]': 'readonly()',
    '[class.fui-input--invalid]': 'showInvalid()',
  },
})
export class FuiTimePicker extends FuiFormControlBase implements FormValueControl<Date | null> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly nativeInput = viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly listbox = viewChild<ElementRef<HTMLElement>>('listbox');
  protected readonly origin = inject(CdkOverlayOrigin);

  /** Selected time (two-way bindable; synced by `[formField]`). */
  readonly value = model<Date | null>(null);
  /** Whether the list is shown. */
  readonly open = model(false);

  readonly startHour = input(0, { transform: numberAttribute });
  /** Exclusive. A value below `startHour` continues into the next day. */
  readonly endHour = input(24, { transform: numberAttribute });
  /** Minutes between two options. */
  readonly increment = input(30, { transform: numberAttribute });
  readonly hourCycle = input<FuiTimePickerHourCycle>('h23');
  readonly showSeconds = input(false, { transform: booleanAttribute });
  /** Day that the times belong to. */
  readonly dateAnchor = input<Date | null>(null);
  readonly freeform = input(false, { transform: booleanAttribute });
  readonly formatDateToTimeString = input<FuiFormatDateToTimeString | null>(null);
  readonly parseTimeStringToDate = input<FuiParseTimeStringToDate | null>(null);
  readonly appearance = input<'outline' | 'underline' | 'filled-darker' | 'filled-lighter'>(
    'outline',
  );
  /** Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<'small' | 'medium' | 'large' | undefined>(undefined);
  readonly placeholder = input('');
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly inlinePopup = input(false, { transform: booleanAttribute });
  /** `aria-label` of the clear button. */
  readonly clearLabel = input('Clear time');
  /** `aria-label` of the button that opens the list. */
  readonly toggleLabel = input('Open time picker');

  /** Emitted when the user selects, types or clears the time. */
  readonly timeChange = output<FuiTimeSelectionData>();

  private readonly editable = computed(() => !this.disabled() && !this.readonly());
  protected readonly isOpen = computed(() => this.open() && this.editable());
  protected readonly listboxId = inject(FuiIdGenerator).next('timepicker-listbox');

  /** Start of the listed range; also the day that typed times are applied to. */
  private readonly rangeStart = computed(() => {
    const date = new Date(this.dateAnchor() ?? this.value() ?? new Date());
    date.setHours(this.startHour(), 0, 0, 0);
    return date;
  });
  private readonly rangeMinutes = computed(() => {
    const hours = this.endHour() - this.startHour();
    return (hours < 0 ? hours + 24 : hours) * 60;
  });

  protected readonly options = computed<FuiTimeOption[]>(() => {
    const increment = this.increment();
    if (!(increment > 0)) {
      return [];
    }
    const start = this.rangeStart();
    return Array.from({ length: Math.ceil(this.rangeMinutes() / increment) }, (_, i) => {
      const date = new Date(start);
      date.setMinutes(i * increment);
      return { date, text: this.format(date) };
    });
  });

  protected readonly selectedIndex = computed(() => {
    const value = this.value();
    return value ? this.options().findIndex((option) => this.isSameTime(option.date, value)) : -1;
  });

  protected readonly text = linkedSignal(() => {
    const value = this.value();
    return value ? this.format(value) : '';
  });
  /** Whether the text was typed and has not been validated yet. */
  private readonly hasDraft = linkedSignal({ source: this.value, computation: () => false });
  private readonly error = linkedSignal<Date | null, FuiTimePickerErrorType | undefined>({
    source: this.value,
    computation: () => undefined,
  });
  /** Index of the highlighted option, or `-1`. */
  protected readonly activeIndex = signal(-1);
  protected readonly keyboard = signal(false);

  protected readonly resolvedSize = computed(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );
  protected readonly showInvalid = computed(
    () => this.resolvedInvalid() || this.error() !== undefined,
  );
  protected readonly showClear = computed(
    () => this.clearable() && this.editable() && (this.value() !== null || this.text() !== ''),
  );
  protected readonly activeId = computed(() =>
    this.isOpen() && this.activeIndex() >= 0 ? this.optionId(this.activeIndex()) : null,
  );

  protected readonly positions = getConnectedPositions('below-start', 2, false);
  protected readonly popupLocation = injectPopupLocation(this.inlinePopup);

  constructor() {
    super();

    effect(() => {
      if (!this.editable()) {
        untracked(() => this.open.set(false));
      }
    });

    // Also highlights an option when the list was opened through `open`.
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          if (this.activeIndex() < 0 && !this.hasDraft()) {
            this.activeIndex.set(Math.max(0, this.selectedIndex()));
          }
        });
      }
    });

    afterRenderEffect(() => {
      this.activeIndex();
      if (this.listbox()) {
        untracked(() => this.scrollIntoView());
      }
    });
  }

  /** Focuses the text field. */
  focus(options?: FocusOptions): void {
    this.nativeInput().nativeElement.focus(options);
  }

  /** Discards the typed text. Called by Signal Forms when the form is reset. */
  reset(): void {
    const value = this.value();
    this.text.set(value ? this.format(value) : '');
    this.hasDraft.set(false);
    this.error.set(undefined);
    // The discarded text may never have been rendered, in which case the binding sees no change.
    this.nativeInput().nativeElement.value = this.text();
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-${index}`;
  }

  protected scrollIntoView(): void {
    this.listbox()
      ?.nativeElement.querySelector<HTMLElement>('.fui-timepicker__option--active')
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.text.set(text);
    this.hasDraft.set(true);
    this.show();
    const query = text.trim().toLowerCase();
    this.activeIndex.set(
      query
        ? this.options().findIndex((option) =>
            this.freeform()
              ? option.text.toLowerCase() === query
              : option.text.toLowerCase().startsWith(query),
          )
        : -1,
    );
  }

  protected onClick(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.show();
    }
  }

  protected onToggle(): void {
    this.focus();
    this.onClick();
  }

  protected onClear(): void {
    this.value.set(null);
    this.reset();
    this.report(this.resolvedRequired() ? 'required' : undefined);
    this.focus();
  }

  protected onOptionClick(option: FuiTimeOption): void {
    this.select(option);
    this.close();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!this.editable() || event.isComposing || event.ctrlKey || event.metaKey) {
      return;
    }
    const open = this.isOpen();
    const last = this.options().length - 1;
    const active = this.options()[this.activeIndex()];
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        this.keyboard.set(true);
        if (open) {
          this.move(event.key === 'ArrowDown' ? 1 : -1);
        } else {
          this.show();
        }
        break;
      case 'PageDown':
      case 'PageUp':
        if (!open) {
          return;
        }
        this.keyboard.set(true);
        this.move(event.key === 'PageDown' ? PAGE_SIZE : -PAGE_SIZE);
        break;
      case 'Home':
      case 'End':
        if (!open) {
          return;
        }
        this.keyboard.set(true);
        this.activeIndex.set(event.key === 'Home' ? 0 : last);
        break;
      case 'Enter':
        if (open && active) {
          this.select(active);
          this.close();
        } else if (this.hasDraft()) {
          this.validate();
          this.close();
        } else if (open) {
          this.close();
        } else {
          return;
        }
        break;
      case 'Tab':
        if (open && active && (this.hasDraft() || this.keyboard())) {
          this.select(active);
        }
        this.close();
        return;
      case 'Escape':
        if (!open) {
          return;
        }
        // Keep Escape from also closing an enclosing dialog, popover, etc.
        event.stopPropagation();
        this.close();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (this.hostElement.contains(next)) {
      return;
    }
    if (this.hasDraft()) {
      this.validate();
    }
    this.close();
    this.touch.emit();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.hostElement.contains(event.target as Node)) {
      this.close();
    }
  }

  protected onOverlayDetach(): void {
    this.close();
  }

  private show(): void {
    if (!this.editable() || this.isOpen()) {
      return;
    }
    this.activeIndex.set(Math.max(0, this.selectedIndex()));
    this.open.set(true);
  }

  private close(): void {
    this.keyboard.set(false);
    this.activeIndex.set(-1);
    this.open.set(false);
  }

  private move(delta: number): void {
    const last = this.options().length - 1;
    this.activeIndex.update((index) => Math.min(last, Math.max(0, index + delta)));
  }

  private select(option: FuiTimeOption): void {
    this.value.set(option.date);
    this.reset();
    this.report(undefined);
  }

  private validate(): void {
    this.hasDraft.set(false);
    const text = this.text().trim();
    if (!text) {
      this.value.set(null);
      this.reset();
      this.report(this.resolvedRequired() ? 'required' : undefined);
      return;
    }
    const parse = this.parseTimeStringToDate() ?? defaultParseTimeStringToDate;
    const start = this.rangeStart();
    let date = parse(text, start);
    if (!this.freeform()) {
      const time = date;
      const match = this.options().find(
        (option) =>
          option.text.toLowerCase() === text.toLowerCase() ||
          (time && this.isSameTime(option.date, time)),
      );
      // Only listed times can be selected, so other text is discarded.
      if (match) {
        this.select(match);
      } else {
        this.reset();
      }
      return;
    }
    if (!date || Number.isNaN(date.getTime())) {
      this.report('invalid-input');
      return;
    }
    const minutesFromStart = (time: Date) => (time.getTime() - start.getTime()) / 60_000;
    // Times after midnight of a range that continues into the next day.
    if (minutesFromStart(date) < 0) {
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      if (minutesFromStart(nextDay) < this.rangeMinutes()) {
        date = nextDay;
      }
    }
    const minutes = minutesFromStart(date);
    if (minutes < 0 || minutes >= this.rangeMinutes()) {
      this.report('out-of-bounds');
      return;
    }
    this.value.set(date);
    this.reset();
    this.report(undefined);
  }

  private report(errorType: FuiTimePickerErrorType | undefined): void {
    this.error.set(errorType);
    this.timeChange.emit({
      selectedTime: this.value(),
      selectedTimeText: this.text(),
      errorType,
    });
  }

  private format(date: Date): string {
    const format = this.formatDateToTimeString() ?? defaultFormatDateToTimeString;
    return format(date, { hourCycle: this.hourCycle(), showSeconds: this.showSeconds() });
  }

  private isSameTime(a: Date, b: Date): boolean {
    return (
      a.getHours() === b.getHours() &&
      a.getMinutes() === b.getMinutes() &&
      (!this.showSeconds() || a.getSeconds() === b.getSeconds())
    );
  }
}
