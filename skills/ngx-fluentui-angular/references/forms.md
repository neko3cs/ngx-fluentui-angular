# Forms, Inputs, and Pickers

All value controls implement `@angular/forms/signals` `FormValueControl<T>` (and boolean controls implement `FormCheckboxControl`), and also work standalone with `[(value)]` / `[(checked)]`. Do not mix `ControlValueAccessor` with Signal Forms.

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Signal Forms | Notes |
| --- | --- | --- | --- | --- |
| `/field` | `FuiField`, `FuiFieldLabel`, `FuiFieldHint`, `FuiFieldValidationMessage`, `FuiFieldValidationIcon`, `FuiFieldControl`, `FUI_FIELD_CONTEXT`, `FuiFieldOrientation`, `FuiFieldSize`, `FuiFieldValidationState` | `fui-field`, `[fuiFieldControl]`, `[fuiFieldLabel]`, `[fuiFieldHint]`, `[fuiFieldValidationMessage]`, `[fuiFieldValidationIcon]` | Wraps controls | Connects label, hint, required, size, and `aria-invalid` / `aria-describedby` to inner `FuiFormControlBase` controls |
| `/label` | `FuiLabel`, `FuiLabelSize`, `FuiLabelWeight` | `label[fuiLabel]` | — | Standalone label (`required`, `disabled`, `size`, `weight`) |
| `/input` | `FuiInput`, `FuiInputContentBefore`, `FuiInputContentAfter`, `FuiInputAppearance`, `FuiInputSize` | `fui-input`, `[fuiInputContentBefore]`, `[fuiInputContentAfter]` | `FormValueControl<string>` | `appearance`: `'outline' \| 'underline' \| 'filled-darker' \| 'filled-lighter'` |
| `/textarea` | `FuiTextarea`, `FuiTextareaAppearance`, `FuiTextareaResize`, `FuiTextareaSize` | `fui-textarea` | `FormValueControl<string>` | Deprecated `filled-*-shadow` variants are not supported |
| `/checkbox` | `FuiCheckbox`, `FuiCheckboxLabelPosition`, `FuiCheckboxShape`, `FuiCheckboxSize` | `fui-checkbox` | `FormCheckboxControl` | Supports `indeterminate`, `label`, `labelPosition`, `shape` (`'square' \| 'circular'`), `size`; bind boolean `checked` via `[checked]` / `[(checked)]` |
| `/switch` | `FuiSwitch`, `FuiSwitchLabelPosition`, `FuiSwitchSize` | `fui-switch` | `FormCheckboxControl` | Supports `disabledFocusable`, `label`, `labelPosition` (`'after' \| 'before' \| 'above'`), `size`; bind `[(checked)]` |
| `/radio` | `FuiRadioGroup`, `FuiRadio`, `FuiRadioGroupLayout`, `FuiRadioLabelPosition` | `fui-radio-group`, `fui-radio` | `FormValueControl<string>` | `FuiRadio` works inside `<fui-radio-group>` OR standalone with `name` and `[(checked)]` |
| `/slider` | `FuiSlider`, `FuiSliderSize` | `fui-slider` | `FormValueControl<number>` | Supports `min`, `max`, `step`, `vertical`, `size` |
| `/spinbutton` | `FuiSpinButton`, `FuiSpinButtonAppearance`, `FuiSpinButtonSize` | `fui-spin-button` | `FormValueControl<number \| null>` | Supports `min`, `max`, `step`, `stepPage`, `precision`, `displayWith` (`(value: number) => string`) |
| `/select` | `FuiSelect`, `FuiSelectAppearance`, `FuiSelectSize` | `fui-select` | `FormValueControl<string>` | Wraps native `<option>` / `<optgroup>` projected inside `<fui-select>` |
| `/dropdown` | `FuiDropdown`, `FuiListbox`, `FuiOption`, `FuiOptionGroup`, `FuiDropdownAppearance`, `FuiDropdownSize`, `FuiListboxValue` | `fui-dropdown`, `fui-listbox`, `fui-option`, `fui-option-group` | `FormValueControl<string>` (`readonly string[]` with `multiselect`) | `fui-option` requires `value`; `clearable` works in both single and `multiselect`; `inlinePopup` uses Popover API when available; Tab commits active option in single-select |
| `/combobox` | `FuiCombobox`, `FuiComboboxFilter` | `fui-combobox` | `FormValueControl<string>` (`readonly string[]` with `multiselect`) | Uses `FuiOption` / `FuiOptionGroup` from `/dropdown`; `filter` (`true` = case-insensitive substring match, or custom `(text, query) => boolean`), `freeform`, `queryChange` |
| `/search` | `FuiSearchBox`, `FuiSearchBoxContentBefore`, `FuiSearchBoxContentAfter`, `FuiSearchBoxAppearance`, `FuiSearchBoxSize` | `fui-search-box`, `[fuiSearchBoxContentBefore]`, `[fuiSearchBoxContentAfter]` | `FormValueControl<string>` | Dismiss button appears while focused (v9 parity); `Escape` also clears non-empty editable value |
| `/infolabel` | `FuiInfoLabel`, `FuiInfoButton`, `FuiInfoContent`, `FuiInfoButtonSize` | `fui-info-label`, `fui-info-button`, `ng-template[fuiInfoContent]` | — | Rich info content uses `<ng-template fuiInfoContent>` |
| `/rating` | `FuiRating`, `FuiRatingDisplay`, `FuiRatingItem`, `FuiRatingIconFilled`, `FuiRatingIconOutline`, `FuiRatingColor`, `FuiRatingSize`, `FuiRatingStep`, `FuiRatingItemLabelFn` | `fui-rating`, `fui-rating-display`, `fui-rating-item`, `ng-template[fuiRatingIconFilled]`, `ng-template[fuiRatingIconOutline]` | `FormValueControl<number>` | Half-star step requires property binding `[step]="0.5"` (no string transform); supports `max`, `color` (`'neutral' \| 'brand' \| 'marigold'`) |
| `/color-picker` | `FuiColorPicker`, `FuiColorArea`, `FuiColorSlider`, `FuiAlphaSlider`, `FuiHsvColor`, `FuiHslColor`, `FuiColorChannel`, `FuiColorPickerShape`, `hexToHsv`, `hsvToHex`, `hsvToHsl`, `hsvToCssString` | `fui-color-picker`, `fui-color-area`, `fui-color-slider`, `fui-alpha-slider` | `FormValueControl<FuiHsvColor>` | `FuiHsvColor` ranges: `h` is `0..360`, `s` / `v` / `a` are `0..1`. Place `fui-color-area`, `fui-color-slider`, `fui-alpha-slider` inside `fui-color-picker` |
| `/swatch-picker` | `FuiSwatchPicker`, `FuiSwatchPickerRow`, `FuiColorSwatch`, `FuiImageSwatch`, `FuiEmptySwatch`, `FuiSwatchPickerFocusMode`, `FuiSwatchPickerLayout`, `FuiSwatchShape`, `FuiSwatchSize`, `FuiSwatchSpacing` | `fui-swatch-picker`, `fui-swatch-picker-row`, `button[fuiColorSwatch]`, `button[fuiImageSwatch]`, `button[fuiEmptySwatch]` | `FormValueControl<string>` | Supports `layout="grid"` with `<fui-swatch-picker-row>` or flat row |
| `/tag-picker` | `FuiTagPicker`, `FuiTagPickerControl`, `FuiTagPickerGroup`, `FuiTagPickerInput`, `FuiTagPickerButton`, `FuiTagPickerList`, `FuiTagPickerOption`, `FuiTagPickerOptionGroup`, `FuiTagPickerOptionMedia`, `FuiTagPickerOptionSecondaryContent`, `FuiTagPickerSecondaryAction` | `fui-tag-picker`, `fui-tag-picker-control`, `fui-tag-picker-group`, `input[fuiTagPickerInput]`, `button[fuiTagPickerButton]`, `fui-tag-picker-list`, `fui-tag-picker-option`, `fui-tag-picker-option-group` | `FormValueControl<readonly string[]>` | Combine with `FuiTag` from `/tags` inside `fui-tag-picker-group`. Filtering and excluding already-selected options is done by the consumer |
| `/calendar` | `FuiCalendar`, `FuiCalendarAnimationDirection`, `FuiCalendarGetMarkedDays`, `FuiCalendarSelectDateEvent`, `FuiCalendarStrings`, `FuiDateFormatting`, `FuiDateRangeType`, `FuiDayOfWeek`, date helpers | `fui-calendar` | `FormValueControl<Date \| null>` | `dateRangeType` (`'day' \| 'week' \| 'work-week' \| 'month'`) syncs `[(range)]`; `(selectDate)` emits `{ date: Date; selectedDateRange: Date[] }`; supports `getMarkedDays`, `animationDirection`, `minDate`, `maxDate`, `restrictedDates`, `showWeekNumbers`, `showMonthPickerAsOverlay` |
| `/datepicker` | `FuiDatePicker`, `FuiDatePickerStrings`, `FuiDatePickerValidationError`, `FuiDatePickerValidationResult` | `fui-datepicker` | `FormValueControl<Date \| null>` | `(selectDate)` emits `Date \| null`; `allowTextInput` validates on Enter/blur and emits `(validationResult)`; forwards `getMarkedDays`, `animationDirection`, `minDate`, `maxDate`, `restrictedDates`, `clearable` |
| `/timepicker` | `FuiTimePicker`, `FuiTimePickerHourCycle`, `FuiTimeSelectionData`, `FuiTimeOption` | `fui-timepicker` | `FormValueControl<Date \| null>` | Key inputs: `startHour`, `endHour`, `increment` (minutes), `hourCycle` (`'h12' \| 'h23'`), `freeform`, `clearable`. Override formatting via `formatDateToTimeString` / `parseTimeStringToDate` |

## Key Usage Patterns

### Dropdown / Combobox with Dynamic Options

```html
<fui-combobox filter clearable placeholder="Search fruit..." [(value)]="fruit">
  @for (item of fruits(); track item.id) {
    <fui-option [value]="item.id">{{ item.label }}</fui-option>
  }
</fui-combobox>
```

### Standalone Radio vs RadioGroup

```html
<!-- Inside RadioGroup -->
<fui-radio-group aria-label="Plan" [(value)]="plan">
  <fui-radio value="free" label="Free" />
  <fui-radio value="pro" label="Pro" />
</fui-radio-group>

<!-- Standalone Radios sharing a native name -->
<fui-radio name="choice" value="a" label="Option A" [(checked)]="aChecked" />
<fui-radio name="choice" value="b" label="Option B" [(checked)]="bChecked" />
```

### TagPicker (Consumer-Side Filtering & Exclusion)

```ts
protected readonly allSkills = ['Angular', 'TypeScript', 'Signals', 'Fluent 2'];
protected readonly selected = signal<readonly string[]>(['Angular']);
protected readonly query = signal('');
protected readonly filteredOptions = computed(() => {
  const q = this.query().trim().toLowerCase();
  return this.allSkills.filter(
    (s) => !this.selected().includes(s) && s.toLowerCase().includes(q),
  );
});
```

```html
<fui-tag-picker [(value)]="selected">
  <fui-tag-picker-control>
    <fui-tag-picker-group>
      @for (skill of selected(); track skill) {
        <fui-tag [value]="skill">{{ skill }}</fui-tag>
      }
    </fui-tag-picker-group>
    <input fuiTagPickerInput [(value)]="query" placeholder="Add skill..." />
  </fui-tag-picker-control>
  <fui-tag-picker-list>
    @for (option of filteredOptions(); track option) {
      <fui-tag-picker-option [value]="option">{{ option }}</fui-tag-picker-option>
    }
  </fui-tag-picker-list>
</fui-tag-picker>
```

### DatePicker with Marked Days

```html
<fui-datepicker
  placeholder="Select date"
  allowTextInput
  clearable
  [getMarkedDays]="getMarkedDays"
  animationDirection="horizontal"
  [(value)]="selectedDate"
/>
```
