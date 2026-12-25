import { Dropdown, type DropdownProps, Option } from '@fluentui/react-components';
import {
  DROPDOWN_APPEARANCES,
  DROPDOWN_OPTIONS,
  DROPDOWN_SIZES,
  DROPDOWN_STATES,
} from './dropdown-options';

const options = DROPDOWN_OPTIONS.map(({ value, text, disabled }) => (
  <Option key={value} value={value} disabled={disabled}>
    {text}
  </Option>
));

export type ReactDropdownPlaygroundProps = Pick<
  DropdownProps,
  'appearance' | 'size' | 'placeholder' | 'disabled' | 'multiselect' | 'clearable' | 'inlinePopup'
> & { invalid: boolean };

export function ReactDropdownPlayground({ invalid, ...props }: ReactDropdownPlaygroundProps) {
  return (
    <Dropdown
      // Clears the selection when `multiselect` changes, like the Angular version.
      key={String(props.multiselect)}
      {...props}
      aria-label="Dropdown"
      aria-invalid={invalid || undefined}
    >
      {options}
    </Dropdown>
  );
}

export function ReactDropdownMatrix() {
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
                  <Dropdown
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
                  </Dropdown>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
