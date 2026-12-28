import { Directionality } from '@angular/cdk/bidi';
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
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { isElementRtl } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiFormControlBase } from '@neko3cs/ngx-fluentui-angular/field';
import {
  DEFAULT_FUI_CALENDAR_STRINGS,
  DEFAULT_FUI_DATE_FORMATTING,
  type FuiCalendarSelectDateEvent,
  type FuiCalendarStrings,
  type FuiDateFormatting,
} from './calendar-strings';
import {
  type FuiDateRangeType,
  type FuiDayOfWeek,
  addDays,
  addMonths,
  addYears,
  clampDate,
  compareDatePart,
  compareDates,
  createDate,
  getDateRangeArray,
  getStartOfWeek,
  getWeekNumber,
  isDateInBounds,
  isDateRestricted,
} from './date-utils';

/** Columns of the month and year grids. */
const PICKER_COLUMNS = 4;
/** Months and years shown in one picker grid. */
const PICKER_CELLS = 12;

/** Direction of the slide animation when navigating months or years in {@link FuiCalendar}. */
export type FuiCalendarAnimationDirection = 'vertical' | 'horizontal';

/** Returns the dates within `[startingDate, endingDate]` that should show a marker dot. */
export type FuiCalendarGetMarkedDays = (startingDate: Date, endingDate: Date) => readonly Date[];

type Pane = 'day' | 'month';
type MotionDirection = 'forward' | 'backward' | null;

interface GridMotion {
  readonly direction: MotionDirection;
  readonly tick: number;
}

interface PickerCell {
  readonly key: number;
  readonly text: string;
  readonly label: string;
  readonly selected: boolean;
  readonly current: boolean;
  readonly disabled: boolean;
  readonly active: boolean;
}

function rows<T>(cells: readonly T[]): T[][] {
  return Array.from({ length: cells.length / PICKER_COLUMNS }, (_, i) =>
    cells.slice(i * PICKER_COLUMNS, (i + 1) * PICKER_COLUMNS),
  );
}

function sameDates(a: readonly Date[], b: readonly Date[]): boolean {
  return a.length === b.length && a.every((date, i) => compareDates(date, b[i]));
}

/**
 * Fluent 2 Calendar following `@fluentui/react-calendar-compat`, implementing the Signal Forms
 * `FormValueControl<Date | null>` contract (usable with `[formField]` or standalone `[(value)]`).
 *
 * `dateRangeType` selects a week, work week or month at once; `value` is then the picked day and
 * `range` every selectable day of the selection.
 */
@Component({
  selector: 'fui-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './calendar.css',
  templateUrl: './calendar.html',
  host: {
    class: 'fui-calendar',
    '[class.fui-calendar--disabled]': 'disabled()',
    '[class.fui-calendar--invalid]': 'resolvedInvalid()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class FuiCalendar extends FuiFormControlBase implements FormValueControl<Date | null> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly directionality = inject(Directionality, { optional: true });

  protected override readonly labelable = false;

  /** Selected day (two-way bindable; synced by `[formField]`). */
  readonly value = model<Date | null>(null);
  /** Days of the selection, kept in step with `value` and `dateRangeType`. */
  readonly range = model<readonly Date[]>([]);

  readonly dateRangeType = input<FuiDateRangeType>('day');
  readonly firstDayOfWeek = input<FuiDayOfWeek>(0);
  readonly workWeekDays = input<readonly FuiDayOfWeek[]>([1, 2, 3, 4, 5]);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly restrictedDates = input<readonly Date[]>([]);
  readonly today = input<Date>(new Date());
  readonly isMonthPickerVisible = input(true, { transform: booleanAttribute });
  readonly isDayPickerVisible = input(true, { transform: booleanAttribute });
  /** Shows the month picker in place of the day picker, from the day picker's header. */
  readonly showMonthPickerAsOverlay = input(false, { transform: booleanAttribute });
  readonly showGoToToday = input(true, { transform: booleanAttribute });
  readonly showWeekNumbers = input(false, { transform: booleanAttribute });
  readonly showSixWeeksByDefault = input(false, { transform: booleanAttribute });
  readonly highlightCurrentMonth = input(false, { transform: booleanAttribute });
  readonly highlightSelectedMonth = input(false, { transform: booleanAttribute });
  /** Lets the focus reach days that cannot be selected. */
  readonly allFocusable = input(false, { transform: booleanAttribute });
  /** Returns dates in the visible range that display a marker dot. */
  readonly getMarkedDays = input<FuiCalendarGetMarkedDays | null>(null);
  /** Direction of the slide animation when navigating months or years. Defaults to `'vertical'`. */
  readonly animationDirection = input<FuiCalendarAnimationDirection>('vertical');
  readonly strings = input<FuiCalendarStrings>(DEFAULT_FUI_CALENDAR_STRINGS);
  readonly dateTimeFormatter = input<FuiDateFormatting>(DEFAULT_FUI_DATE_FORMATTING);

  /** Emitted when the user picks a date. */
  readonly selectDate = output<FuiCalendarSelectDateEvent>();
  /** Emitted on Escape. */
  readonly dismiss = output<void>();

  /** Day that the day grid was last navigated to. */
  private readonly navigated = linkedSignal<Date | null, Date>({
    source: this.value,
    computation: (value, previous) => value ?? previous?.value ?? this.today(),
  });
  protected readonly viewDate = computed(() =>
    clampDate(this.navigated(), this.minDate(), this.maxDate()),
  );
  private readonly monthCursor = linkedSignal(() => this.viewDate());
  private readonly monthPickerOpen = signal(false);
  protected readonly yearMode = linkedSignal<boolean, boolean>({
    source: this.monthPickerOpen,
    computation: () => false,
  });
  private readonly yearCursor = linkedSignal(() => this.monthCursor().getFullYear());
  private readonly focusRequest = signal<{ readonly pane: Pane } | null>(null);

  private readonly dayMonthKey = computed(
    () => this.viewDate().getFullYear() * 12 + this.viewDate().getMonth(),
  );
  protected readonly dayMotion = linkedSignal<number, GridMotion>({
    source: this.dayMonthKey,
    computation: (monthKey, previous) => {
      if (!previous) {
        return { direction: null, tick: 0 };
      }
      if (monthKey === previous.source) {
        return previous.value;
      }
      return {
        direction: monthKey > previous.source ? 'forward' : 'backward',
        tick: previous.value.tick + 1,
      };
    },
  });

  private readonly pickerPageKey = computed(() =>
    this.yearMode() ? this.yearRangeStart() : this.monthCursor().getFullYear(),
  );
  protected readonly pickerMotion = linkedSignal<
    { readonly yearMode: boolean; readonly key: number },
    GridMotion
  >({
    source: computed(() => ({ yearMode: this.yearMode(), key: this.pickerPageKey() })),
    computation: (current, previous) => {
      if (!previous || current.yearMode !== previous.source.yearMode) {
        return { direction: null, tick: 0 };
      }
      if (current.key === previous.source.key) {
        return previous.value;
      }
      return {
        direction: current.key > previous.source.key ? 'forward' : 'backward',
        tick: previous.value.tick + 1,
      };
    },
  });

  protected readonly isOverlayMode = computed(
    () =>
      this.showMonthPickerAsOverlay() && this.isMonthPickerVisible() && this.isDayPickerVisible(),
  );
  protected readonly showDayPane = computed(
    () => this.isDayPickerVisible() && !(this.isOverlayMode() && this.monthPickerOpen()),
  );
  protected readonly showMonthPane = computed(
    () => this.isMonthPickerVisible() && (!this.isOverlayMode() || this.monthPickerOpen()),
  );
  protected readonly canGoToToday = computed(() => {
    const today = this.today();
    const day = this.viewDate();
    const month = this.monthCursor();
    return (
      day.getFullYear() !== today.getFullYear() ||
      day.getMonth() !== today.getMonth() ||
      month.getFullYear() !== today.getFullYear() ||
      month.getMonth() !== today.getMonth()
    );
  });

  private readonly selectedDates = computed(() => {
    const value = this.value();
    return value
      ? getDateRangeArray(
          value,
          this.dateRangeType(),
          this.firstDayOfWeek(),
          this.workWeekDays(),
        ).filter((date) => this.isSelectable(date))
      : [];
  });

  protected readonly weekdays = computed(() => {
    const { days, shortDays } = this.strings();
    return Array.from({ length: 7 }, (_, i) => {
      const day = (this.firstDayOfWeek() + i) % 7;
      return { day, name: days[day], shortName: shortDays[day] };
    });
  });

  protected readonly dayHeader = computed(() =>
    this.dateTimeFormatter().formatMonthYear(this.viewDate(), this.strings()),
  );

  protected readonly weeks = computed(() => {
    const view = this.viewDate();
    const month = view.getMonth();
    const firstDayOfWeek = this.firstDayOfWeek();
    const selected = this.selectedDates();
    const formatter = this.dateTimeFormatter();
    const strings = this.strings();
    const isSelected = (date: Date) => selected.some((other) => compareDates(date, other));
    const first = createDate(view.getFullYear(), month, 1);
    const last = createDate(view.getFullYear(), month + 1, 0);
    let start = getStartOfWeek(first, firstDayOfWeek);
    const weeks: Date[][] = [];
    do {
      weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
      start = addDays(start, 7);
    } while (
      compareDatePart(start, last) <= 0 ||
      (this.showSixWeeksByDefault() && weeks.length < 6)
    );

    const firstVisibleDay = weeks[0][0];
    const lastVisibleDay = weeks[weeks.length - 1][6];
    const markedDays = this.getMarkedDays()?.(firstVisibleDay, lastVisibleDay) ?? [];
    const isMarked = (date: Date) => markedDays.some((other) => compareDates(date, other));

    const active = this.activeDay(view);
    return weeks.map((dates) => ({
      key: dates[0].getTime(),
      weekNumber: getWeekNumber(dates[6], firstDayOfWeek),
      days: dates.map((date, i) => {
        const isDaySelected = isSelected(date);
        return {
          date,
          key: date.getTime(),
          text: formatter.formatDay(date),
          label: formatter.formatMonthDayYear(date, strings),
          outside: date.getMonth() !== month,
          today: compareDates(date, this.today()),
          marked: isMarked(date),
          selected: isDaySelected,
          rangeStart: isDaySelected && (i === 0 || !isSelected(dates[i - 1])),
          rangeEnd: isDaySelected && (i === 6 || !isSelected(dates[i + 1])),
          disabled: !this.isSelectable(date),
          active: compareDates(date, active),
        };
      }),
    }));
  });

  protected readonly monthHeader = computed(() =>
    this.dateTimeFormatter().formatYear(this.monthCursor()),
  );

  protected readonly yearRangeStart = computed(
    () => Math.floor(this.yearCursor() / PICKER_CELLS) * PICKER_CELLS,
  );

  protected readonly yearHeader = computed(
    () => `${this.yearRangeStart()} - ${this.yearRangeStart() + PICKER_CELLS - 1}`,
  );

  protected readonly pickerRows = computed<PickerCell[][]>(() =>
    rows(this.yearMode() ? this.yearCells() : this.monthCells()),
  );

  constructor() {
    super();

    effect(() => {
      const dates = this.selectedDates();
      untracked(() => {
        if (!sameDates(dates, this.range())) {
          this.range.set(dates);
        }
      });
    });

    // The button to focus may only exist after the pane it is in has been rendered.
    afterRenderEffect(() => {
      const request = this.focusRequest();
      if (request) {
        this.activeButton(request.pane)?.focus({ preventScroll: true });
      }
    });
  }

  /** Focuses the active day, or the active month or year without a day picker. */
  focus(options?: FocusOptions): void {
    (this.activeButton('day') ?? this.activeButton('month'))?.focus(options);
  }

  protected canShowMonth(delta: number): boolean {
    const view = this.viewDate();
    const first = createDate(view.getFullYear(), view.getMonth() + delta, 1);
    const last = createDate(view.getFullYear(), view.getMonth() + delta + 1, 0);
    const [min, max] = [this.minDate(), this.maxDate()];
    return (!min || compareDatePart(last, min) >= 0) && (!max || compareDatePart(first, max) <= 0);
  }

  protected canShowPicker(delta: number): boolean {
    const [from, to] = this.yearMode()
      ? [
          this.yearRangeStart() + delta * PICKER_CELLS,
          this.yearRangeStart() + (delta + 1) * PICKER_CELLS - 1,
        ]
      : [this.monthCursor().getFullYear() + delta, this.monthCursor().getFullYear() + delta];
    const [min, max] = [this.minDate(), this.maxDate()];
    return (!min || to >= min.getFullYear()) && (!max || from <= max.getFullYear());
  }

  protected showMonth(delta: number): void {
    if (this.canShowMonth(delta)) {
      this.navigated.set(addMonths(this.viewDate(), delta));
    }
  }

  protected showPickerPage(delta: number): void {
    if (!this.canShowPicker(delta)) {
      return;
    }
    if (this.yearMode()) {
      this.yearCursor.update((year) => year + delta * PICKER_CELLS);
    } else {
      this.monthCursor.update((date) => addYears(date, delta));
    }
  }

  protected openMonthPicker(): void {
    this.monthPickerOpen.set(true);
    this.focusRequest.set({ pane: 'month' });
  }

  protected toggleYearMode(): void {
    this.yearMode.update((yearMode) => !yearMode);
  }

  protected goToToday(): void {
    this.navigated.set(new Date(this.today()));
    this.monthPickerOpen.set(false);
    this.yearMode.set(false);
  }

  protected selectDay(date: Date): void {
    if (this.disabled() || !this.isSelectable(date)) {
      return;
    }
    this.navigated.set(date);
    // The clicked button is replaced when the day belongs to another month.
    this.focusRequest.set({ pane: 'day' });
    this.commit(date);
  }

  protected selectPickerCell(cell: PickerCell): void {
    if (cell.disabled || this.disabled()) {
      return;
    }
    if (this.yearMode()) {
      this.monthCursor.update((date) => addYears(date, cell.key - date.getFullYear()));
      this.yearMode.set(false);
      this.focusRequest.set({ pane: 'month' });
      return;
    }
    const view = this.viewDate();
    const month = createDate(this.monthCursor().getFullYear(), cell.key, 1);
    const monthsAway =
      (month.getFullYear() - view.getFullYear()) * 12 + month.getMonth() - view.getMonth();
    const date = clampDate(addMonths(view, monthsAway), this.minDate(), this.maxDate());
    this.navigated.set(date);
    this.monthPickerOpen.set(false);
    if (this.isDayPickerVisible()) {
      this.focusRequest.set({ pane: 'day' });
    } else if (this.isSelectable(date)) {
      this.commit(date);
    }
  }

  protected onDayKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const current = this.activeDay(this.viewDate()) ?? this.viewDate();
    const forward = this.isRtl() ? -1 : 1;
    const weekStart = getStartOfWeek(current, this.firstDayOfWeek());
    let target: Date;
    let step = 1;
    switch (event.key) {
      case 'ArrowLeft':
        step = -forward;
        target = addDays(current, step);
        break;
      case 'ArrowRight':
        step = forward;
        target = addDays(current, step);
        break;
      case 'ArrowUp':
        step = -7;
        target = addDays(current, step);
        break;
      case 'ArrowDown':
        step = 7;
        target = addDays(current, step);
        break;
      case 'Home':
        target = weekStart;
        break;
      case 'End':
        step = -1;
        target = addDays(weekStart, 6);
        break;
      case 'PageUp':
        step = -1;
        target = event.shiftKey ? addYears(current, -1) : addMonths(current, -1);
        break;
      case 'PageDown':
        target = event.shiftKey ? addYears(current, 1) : addMonths(current, 1);
        break;
      case 'Escape':
        this.dismiss.emit();
        return;
      default:
        return;
    }
    event.preventDefault();
    const next = this.findFocusable(target, step);
    if (next) {
      this.navigated.set(next);
      this.focusRequest.set({ pane: 'day' });
    }
  }

  protected onPickerKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (event.key === 'Escape') {
      if (this.isOverlayMode()) {
        // Only leave the month picker, not an enclosing popup.
        event.preventDefault();
        event.stopPropagation();
        this.monthPickerOpen.set(false);
        this.focusRequest.set({ pane: 'day' });
      } else {
        this.dismiss.emit();
      }
      return;
    }
    const yearMode = this.yearMode();
    const index = yearMode
      ? this.yearCursor() - this.yearRangeStart()
      : this.monthCursor().getMonth();
    const forward = this.isRtl() ? -1 : 1;
    let delta: number;
    switch (event.key) {
      case 'ArrowLeft':
        delta = -forward;
        break;
      case 'ArrowRight':
        delta = forward;
        break;
      case 'ArrowUp':
        delta = -PICKER_COLUMNS;
        break;
      case 'ArrowDown':
        delta = PICKER_COLUMNS;
        break;
      case 'Home':
        delta = -index;
        break;
      case 'End':
        delta = PICKER_CELLS - 1 - index;
        break;
      case 'PageUp':
        delta = -PICKER_CELLS;
        break;
      case 'PageDown':
        delta = PICKER_CELLS;
        break;
      default:
        return;
    }
    event.preventDefault();
    const [min, max] = [this.minDate(), this.maxDate()];
    if (yearMode) {
      const year = this.yearCursor() + delta;
      this.yearCursor.set(
        Math.min(max?.getFullYear() ?? year, Math.max(min?.getFullYear() ?? year, year)),
      );
    } else {
      this.monthCursor.update((date) => clampDate(addMonths(date, delta), min, max));
    }
    this.focusRequest.set({ pane: 'month' });
  }

  protected onFocusOut(event: FocusEvent): void {
    const contains = (node: EventTarget | null) => this.hostElement.contains(node as Node | null);
    if (contains(event.relatedTarget)) {
      return;
    }
    if (event.relatedTarget) {
      this.touch.emit();
      return;
    }
    // Also fired when the focused button is removed by navigating, before the next one is focused.
    queueMicrotask(() => {
      if (!this.destroyRef.destroyed && !contains(this.hostElement.ownerDocument.activeElement)) {
        this.touch.emit();
      }
    });
  }

  private commit(date: Date): void {
    if (this.readonly()) {
      return;
    }
    const range = getDateRangeArray(
      date,
      this.dateRangeType(),
      this.firstDayOfWeek(),
      this.workWeekDays(),
    ).filter((day) => this.isSelectable(day));
    this.value.set(date);
    this.range.set(range);
    this.selectDate.emit({ date, selectedDateRange: range });
  }

  private isSelectable(date: Date): boolean {
    return (
      isDateInBounds(date, this.minDate(), this.maxDate()) &&
      !isDateRestricted(date, this.restrictedDates())
    );
  }

  /** `date`, or the next day in the direction of `step` that can have the focus. */
  private findFocusable(date: Date, step: number): Date | null {
    let target = clampDate(date, this.minDate(), this.maxDate());
    // Bounded, so that restricting every day cannot loop forever.
    for (let i = 0; i <= this.restrictedDates().length; i++) {
      if (!isDateInBounds(target, this.minDate(), this.maxDate())) {
        return null;
      }
      if (this.allFocusable() || !isDateRestricted(target, this.restrictedDates())) {
        return target;
      }
      target = addDays(target, step);
    }
    return null;
  }

  /** Day in the month of `view` that is in the tab order. */
  private activeDay(view: Date): Date | null {
    if (this.allFocusable() || this.isSelectable(view)) {
      return view;
    }
    const first = createDate(view.getFullYear(), view.getMonth(), 1);
    const days = createDate(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    return (
      Array.from({ length: days }, (_, i) => addDays(first, i)).find((date) =>
        this.isSelectable(date),
      ) ?? null
    );
  }

  private monthCells(): PickerCell[] {
    const cursor = this.monthCursor();
    const year = cursor.getFullYear();
    const { months, shortMonths } = this.strings();
    const [min, max, value, today] = [this.minDate(), this.maxDate(), this.value(), this.today()];
    return shortMonths.map((text, month) => ({
      key: month,
      text,
      label: `${months[month]} ${year}`,
      selected:
        this.highlightSelectedMonth() &&
        (value ?? this.viewDate()).getFullYear() === year &&
        (value ?? this.viewDate()).getMonth() === month,
      current:
        this.highlightCurrentMonth() && today.getFullYear() === year && today.getMonth() === month,
      disabled:
        (!!min && compareDatePart(createDate(year, month + 1, 0), min) < 0) ||
        (!!max && compareDatePart(createDate(year, month, 1), max) > 0),
      active: cursor.getMonth() === month,
    }));
  }

  private yearCells(): PickerCell[] {
    const [min, max] = [this.minDate(), this.maxDate()];
    return Array.from({ length: PICKER_CELLS }, (_, i) => {
      const year = this.yearRangeStart() + i;
      return {
        key: year,
        text: String(year),
        label: String(year),
        selected: this.monthCursor().getFullYear() === year,
        current: this.today().getFullYear() === year,
        disabled: (!!min && year < min.getFullYear()) || (!!max && year > max.getFullYear()),
        active: this.yearCursor() === year,
      };
    });
  }

  private activeButton(pane: Pane): HTMLElement | null {
    return this.hostElement.querySelector<HTMLElement>(
      `.fui-calendar__${pane}-pane [role="grid"] button[tabindex="0"]`,
    );
  }

  private isRtl(): boolean {
    return isElementRtl(this.hostElement, this.directionality);
  }
}
