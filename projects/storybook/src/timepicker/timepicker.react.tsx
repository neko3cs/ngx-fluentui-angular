import { TimePicker, type TimePickerProps } from '@fluentui/react-timepicker-compat';
import {
  TIMEPICKER_ANCHOR,
  TIMEPICKER_APPEARANCES,
  TIMEPICKER_SIZES,
  TIMEPICKER_STATES,
} from './timepicker-options';

export type ReactTimePickerPlaygroundProps = Pick<
  TimePickerProps,
  | 'appearance'
  | 'size'
  | 'placeholder'
  | 'disabled'
  | 'clearable'
  | 'freeform'
  | 'hourCycle'
  | 'showSeconds'
  | 'increment'
  | 'startHour'
  | 'endHour'
>;

export function ReactTimePickerPlayground(props: ReactTimePickerPlaygroundProps) {
  return <TimePicker {...props} aria-label="TimePicker" dateAnchor={TIMEPICKER_ANCHOR} />;
}

export function ReactTimePickerMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TIMEPICKER_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TIMEPICKER_APPEARANCES.map((appearance) =>
          TIMEPICKER_STATES.map(({ name, value, disabled }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {TIMEPICKER_SIZES.map((size) => (
                <td key={size}>
                  <TimePicker
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    placeholder="Select a time..."
                    dateAnchor={TIMEPICKER_ANCHOR}
                    defaultSelectedTime={value ?? undefined}
                    defaultValue={value ? '09:30' : undefined}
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
