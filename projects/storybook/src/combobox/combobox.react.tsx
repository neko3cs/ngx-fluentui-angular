import { Combobox, type ComboboxProps, Option } from '@fluentui/react-components';
import {
  DROPDOWN_APPEARANCES,
  DROPDOWN_OPTIONS,
  DROPDOWN_SIZES,
  DROPDOWN_STATES,
} from '../dropdown/dropdown-options';

const options = DROPDOWN_OPTIONS.map(({ value, text, disabled }) => (
  <Option key={value} value={value} disabled={disabled}>
    {text}
  </Option>
));

export type ReactComboboxPlaygroundProps = Pick<
  ComboboxProps,
  | 'appearance'
  | 'size'
  | 'placeholder'
  | 'disabled'
  | 'multiselect'
  | 'clearable'
  | 'inlinePopup'
  | 'freeform'
> & { invalid: boolean };

export function ReactComboboxPlayground({ invalid, ...props }: ReactComboboxPlaygroundProps) {
  return (
    <Combobox
      // Clears the selection when `multiselect` changes, like the Angular version.
      key={String(props.multiselect)}
      {...props}
      aria-label="Combobox"
      aria-invalid={invalid || undefined}
    >
      {options}
    </Combobox>
  );
}

export function ReactComboboxMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {DROPDOWN_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {DROPDOWN_APPEARANCES.map((appearance) =>
          DROPDOWN_STATES.map(({ name, value, disabled, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {DROPDOWN_SIZES.map((size) => (
                <td key={size}>
                  <Combobox
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    placeholder="Select an animal"
                    // Unlike the Angular version, React v9 does not derive the text from the value.
                    defaultValue={DROPDOWN_OPTIONS.find((o) => o.value === value)?.text}
                    defaultSelectedOptions={value ? [value] : []}
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                  >
                    {options}
                  </Combobox>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
