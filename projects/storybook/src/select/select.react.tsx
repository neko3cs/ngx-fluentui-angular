import { Select, type SelectProps } from '@fluentui/react-components';
import { SELECT_APPEARANCES, SELECT_OPTIONS, SELECT_SIZES, SELECT_STATES } from './select-options';

export type ReactSelectPlaygroundProps = Pick<SelectProps, 'appearance' | 'size' | 'disabled'> & {
  invalid: boolean;
};

export function ReactSelectPlayground({ invalid, ...props }: ReactSelectPlaygroundProps) {
  return (
    <Select {...props} aria-label="Select" defaultValue="Red" aria-invalid={invalid || undefined}>
      {SELECT_OPTIONS.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </Select>
  );
}

export function ReactSelectMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SELECT_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SELECT_APPEARANCES.map((appearance) =>
          SELECT_STATES.map(({ name, disabled, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {SELECT_SIZES.map((size) => (
                <td key={size}>
                  <Select
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    defaultValue="Red"
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
                  >
                    {SELECT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
