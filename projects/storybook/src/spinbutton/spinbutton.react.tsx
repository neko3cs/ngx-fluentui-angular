import { SpinButton, type SpinButtonProps } from '@fluentui/react-components';
import { SPINBUTTON_APPEARANCES, SPINBUTTON_SIZES, SPINBUTTON_STATES } from './spinbutton-options';

export type ReactSpinButtonPlaygroundProps = Pick<
  SpinButtonProps,
  'appearance' | 'size' | 'min' | 'max' | 'step' | 'disabled' | 'placeholder'
> & {
  invalid: boolean;
};

export function ReactSpinButtonPlayground({ invalid, ...props }: ReactSpinButtonPlaygroundProps) {
  return (
    <SpinButton
      {...props}
      aria-label="SpinButton"
      defaultValue={10}
      aria-invalid={invalid || undefined}
    />
  );
}

export function ReactSpinButtonMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SPINBUTTON_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SPINBUTTON_APPEARANCES.map((appearance) =>
          SPINBUTTON_STATES.map(({ name, value, disabled, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {SPINBUTTON_SIZES.map((size) => (
                <td key={size}>
                  <SpinButton
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    defaultValue={value}
                    disabled={disabled}
                    aria-invalid={invalid || undefined}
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
