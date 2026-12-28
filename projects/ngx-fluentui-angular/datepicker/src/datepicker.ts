import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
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
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import {
  FuiCalendar,
  type FuiCalendarAnimationDirection,
  type FuiCalendarGetMarkedDays,
  type FuiCalendarSelectDateEvent,
  type FuiDateRangeType,
  type FuiDayOfWeek,
  compareDates,
  isDateInBounds,
  isDateRestricted,
} from '@neko3cs/ngx-fluentui-angular/calendar';
import {
  FuiIdGenerator,
  getConnectedPositions,
  injectPopupLocation,
} from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiInput,
  type FuiInputAppearance,
  FuiInputContentAfter,
  type FuiInputSize,
} from '@neko3cs/ngx-fluentui-angular/input';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { FuiDatePickerInput, FuiIsolateFieldContext } from './datepicker-isolation';
import { FUI_DATEPICKER_POPUP } from './datepicker-popup';
import {
  DEFAULT_FUI_DATEPICKER_STRINGS,
  type FuiDatePickerStrings,
  type FuiDatePickerValidationError,
  type FuiDatePickerValidationResult,
  defaultFormatDate,
  defaultParseDateFromString,
} from './datepicker-utils';

/**
 * Fluent 2 DatePicker following `@fluentui/react-datepicker-compat`: a text field with a popup
 * `<fui-calendar>`, implementing the Signal Forms `FormValueControl<Date | null>` contract.
 *
 * With `allowTextInput`, typed text is parsed on Enter or when the focus leaves. Text that cannot
 * be used keeps the current `value`, marks the field invalid and is reported by `validationResult`.
 */
@Component({
  selector: 'fui-datepicker',
  imports: [
    CdkConnectedOverlay,
    CdkTrapFocus,
    FluentOverlayTheme,
    FuiCalendar,
    FuiDatePickerInput,
    FuiInput,
    FuiInputContentAfter,
    FuiIsolateFieldContext,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './datepicker.css',
  templateUrl: './datepicker.html',
  hostDirectives: [CdkOverlayOrigin],
  providers: [
    {
      provide: FUI_DATEPICKER_POPUP,
      useFactory: () => {
        const picker = inject(FuiDatePicker);
        return { expanded: picker.isOpen, controls: picker.controls, hasPopup: 'dialog' as const };
      },
    },
  ],
  host: {
    class: 'fui-datepicker',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class FuiDatePicker extends FuiFormControlBase implements FormValueControl<Date | null> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly field = viewChild.required(FuiInput);
  private readonly calendar = viewChild(FuiCalendar);
  private readonly popup = viewChild<ElementRef<HTMLElement>>('popup');
  protected readonly hostOrigin = inject(CdkOverlayOrigin);

  /** Selected date (two-way bindable; synced by `[formField]`). */
  readonly value = model<Date | null>(null);
  /** Whether the calendar is shown. */
  readonly open = model(false);

  readonly appearance = input<FuiInputAppearance>('outline');
  /** Falls back to the enclosing `<fui-field>` size, then `'medium'`. */
  readonly size = input<FuiInputSize | undefined>(undefined);
  readonly placeholder = input('');
  readonly allowTextInput = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  /** Leaves the focus in the text field when the calendar opens. */
  readonly disableAutoFocus = input(false, { transform: booleanAttribute });
  readonly openOnClick = input(true, { transform: booleanAttribute });
  readonly inlinePopup = input(false, { transform: booleanAttribute });
  readonly formatDate = input<(date?: Date) => string>(defaultFormatDate);
  readonly parseDateFromString = input<(dateStr: string) => Date | null>(
    defaultParseDateFromString,
  );

  readonly firstDayOfWeek = input<FuiDayOfWeek>(0);
  readonly dateRangeType = input<FuiDateRangeType>('day');
  readonly workWeekDays = input<readonly FuiDayOfWeek[]>([1, 2, 3, 4, 5]);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly restrictedDates = input<readonly Date[]>([]);
  readonly today = input<Date>(new Date());
  readonly isMonthPickerVisible = input(true, { transform: booleanAttribute });
  readonly showMonthPickerAsOverlay = input(false, { transform: booleanAttribute });
  readonly showGoToToday = input(true, { transform: booleanAttribute });
  readonly showWeekNumbers = input(false, { transform: booleanAttribute });
  readonly showSixWeeksByDefault = input(false, { transform: booleanAttribute });
  readonly highlightCurrentMonth = input(false, { transform: booleanAttribute });
  readonly highlightSelectedMonth = input(false, { transform: booleanAttribute });
  readonly allFocusable = input(false, { transform: booleanAttribute });
  readonly getMarkedDays = input<FuiCalendarGetMarkedDays | null>(null);
  readonly animationDirection = input<FuiCalendarAnimationDirection>('vertical');
  readonly strings = input<FuiDatePickerStrings>(DEFAULT_FUI_DATEPICKER_STRINGS);

  /** Emitted when the user picks, types or clears the date. */
  readonly selectDate = output<Date | null>();
  /** Emitted each time typed or cleared text is validated. */
  readonly validationResult = output<FuiDatePickerValidationResult>();

  private readonly editable = computed(() => !this.disabled() && !this.readonly());
  /** @internal */
  readonly isOpen = computed(() => this.open() && this.editable());
  private readonly popupId = inject(FuiIdGenerator).next('datepicker-popup');
  /** @internal */
  readonly controls = computed(() => (this.isOpen() ? this.popupId : null));

  protected readonly text = linkedSignal(() => {
    const value = this.value();
    return value ? this.formatDate()(value) : '';
  });
  /** Whether the text was typed and has not been validated yet. */
  private readonly hasDraft = linkedSignal({ source: this.value, computation: () => false });
  private readonly error = linkedSignal<Date | null, FuiDatePickerValidationError | undefined>({
    source: this.value,
    computation: () => undefined,
  });
  private readonly focusCalendar = signal(false);

  protected readonly fieldSize = computed<FuiInputSize>(
    () => this.size() ?? this.fieldContext?.size() ?? 'medium',
  );
  protected readonly showInvalid = computed(
    () => this.resolvedInvalid() || this.error() !== undefined,
  );
  protected readonly showClear = computed(
    () => this.clearable() && this.editable() && (this.value() !== null || this.text() !== ''),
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

    afterRenderEffect(() => {
      const calendar = this.calendar();
      if (this.focusCalendar() && calendar) {
        untracked(() => this.focusCalendar.set(false));
        calendar.focus({ preventScroll: true });
      }
    });
  }

  /** Focuses the text field. */
  focus(options?: FocusOptions): void {
    this.field().focus(options);
  }

  /** Discards the typed text. Called by Signal Forms when the form is reset. */
  reset(): void {
    const value = this.value();
    const text = value ? this.formatDate()(value) : '';
    // The discarded text may never have been rendered, in which case the bindings see no change.
    this.field().value.set(text);
    this.hostElement.querySelector('input')!.value = text;
    this.text.set(text);
    this.hasDraft.set(false);
    this.error.set(undefined);
  }

  protected onTextChange(text: string): void {
    this.text.set(text);
    this.hasDraft.set(true);
  }

  protected onClick(event: Event): void {
    if (!(event.target instanceof HTMLInputElement) || !this.openOnClick()) {
      return;
    }
    if (this.isOpen()) {
      this.close(false);
    } else {
      this.show();
    }
  }

  protected onToggle(): void {
    if (this.isOpen()) {
      this.close(true);
    } else {
      this.show();
    }
  }

  protected onClear(): void {
    this.value.set(null);
    this.reset();
    this.report(this.resolvedRequired() ? 'required' : undefined);
    this.selectDate.emit(null);
    this.focus();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!(event.target instanceof HTMLInputElement) || !this.editable() || event.isComposing) {
      return;
    }
    switch (event.key) {
      case 'Enter':
        if (this.allowTextInput() && this.hasDraft()) {
          this.validate();
          this.close(false);
        } else if (this.isOpen()) {
          this.close(false);
        } else {
          this.show();
        }
        break;
      case ' ':
        if (this.allowTextInput()) {
          return;
        }
        this.show();
        break;
      case 'ArrowDown':
        if (this.isOpen()) {
          this.calendar()?.focus();
        } else {
          this.show();
        }
        break;
      case 'Escape':
        if (!this.isOpen()) {
          return;
        }
        // Keep Escape from also closing an enclosing dialog, popover, etc.
        event.stopPropagation();
        this.close(false);
        break;
      case 'Tab':
        this.close(false);
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onPopupKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }

  protected onCalendarSelect({ date }: FuiCalendarSelectDateEvent): void {
    const current = this.value();
    this.value.set(compareDates(current, date) ? current : date);
    this.reset();
    this.selectDate.emit(this.value());
    this.close(true);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.hostElement.contains(event.target as Node)) {
      this.close(false);
    }
  }

  protected onOverlayDetach(): void {
    this.open.set(false);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (this.contains(event.relatedTarget)) {
      return;
    }
    if (event.relatedTarget) {
      this.leave();
      return;
    }
    // Also fired when the focused day is removed by navigating, before the next one is focused.
    queueMicrotask(() => {
      if (
        !this.destroyRef.destroyed &&
        !this.contains(this.hostElement.ownerDocument.activeElement)
      ) {
        this.leave();
      }
    });
  }

  private contains(target: EventTarget | null): boolean {
    const node = target as Node | null;
    return this.hostElement.contains(node) || !!this.popup()?.nativeElement.contains(node);
  }

  private leave(): void {
    if (this.allowTextInput() && this.hasDraft()) {
      this.validate();
    }
    this.touch.emit();
  }

  private show(): void {
    if (!this.editable() || this.isOpen()) {
      return;
    }
    this.focusCalendar.set(!this.disableAutoFocus());
    this.open.set(true);
  }

  private close(restoreFocus: boolean): void {
    if (!this.open()) {
      return;
    }
    // Before the focused element is removed with the popup.
    if (restoreFocus) {
      this.focus();
    }
    this.focusCalendar.set(false);
    this.open.set(false);
  }

  private validate(): void {
    this.hasDraft.set(false);
    const text = this.text().trim();
    if (!text) {
      const changed = this.value() !== null;
      this.value.set(null);
      this.reset();
      this.report(this.resolvedRequired() ? 'required' : undefined);
      if (changed) {
        this.selectDate.emit(null);
      }
      return;
    }
    const date = this.parseDateFromString()(text);
    if (!date || Number.isNaN(date.getTime())) {
      this.report('invalid-input');
    } else if (
      !isDateInBounds(date, this.minDate(), this.maxDate()) ||
      isDateRestricted(date, this.restrictedDates())
    ) {
      this.report('out-of-bounds');
    } else {
      const changed = !compareDates(this.value(), date);
      if (changed) {
        this.value.set(date);
      }
      this.reset();
      this.report(undefined);
      if (changed) {
        this.selectDate.emit(date);
      }
    }
  }

  private report(error: FuiDatePickerValidationError | undefined): void {
    this.error.set(error);
    this.validationResult.emit({ error, value: this.value() });
  }
}
