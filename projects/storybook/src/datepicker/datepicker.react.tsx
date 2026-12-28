import { DatePicker, type DatePickerProps } from '@fluentui/react-datepicker-compat';
import {
  DATEPICKER_APPEARANCES,
  DATEPICKER_SIZES,
  DATEPICKER_STATES,
  DATEPICKER_TODAY,
} from './datepicker-options';

export type ReactDatePickerPlaygroundProps = Pick<
  DatePickerProps,
  | 'appearance'
  | 'size'
  | 'placeholder'
  | 'disabled'
  | 'allowTextInput'
  | 'showGoToToday'
  | 'showWeekNumbers'
  | 'showMonthPickerAsOverlay'
>;

export function ReactDatePickerPlayground(props: ReactDatePickerPlaygroundProps) {
  return <DatePicker {...props} aria-label="DatePicker" today={DATEPICKER_TODAY} />;
}

export function ReactDatePickerMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {DATEPICKER_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {DATEPICKER_APPEARANCES.map((appearance) =>
          DATEPICKER_STATES.map(({ name, value, disabled }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {DATEPICKER_SIZES.map((size) => (
                <td key={size}>
                  <DatePicker
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    placeholder="Select a date..."
                    today={DATEPICKER_TODAY}
                    value={value}
                    disabled={disabled}
                  />
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
