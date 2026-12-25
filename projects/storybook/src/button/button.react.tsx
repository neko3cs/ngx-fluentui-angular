import { Button, type ButtonProps } from '@fluentui/react-components';
import {
  BUTTON_APPEARANCES,
  BUTTON_SIZES,
  BUTTON_STATES,
  type ButtonContent,
} from './button-options';

const icon = (
  <svg viewBox="0 0 20 20" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M9 3h2v6h6v2h-6v6H9v-6H3V9h6z" />
  </svg>
);

export type ReactButtonPlaygroundProps = Pick<
  ButtonProps,
  'appearance' | 'size' | 'shape' | 'disabled' | 'disabledFocusable' | 'iconPosition'
> & { label: string; content: ButtonContent };

export function ReactButtonPlayground({ label, content, ...props }: ReactButtonPlaygroundProps) {
  return (
    <Button
      {...props}
      icon={content === 'text' ? undefined : icon}
      aria-label={content === 'icon only' ? label : undefined}
    >
      {content === 'icon only' ? undefined : label}
    </Button>
  );
}

export function ReactButtonMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {BUTTON_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {BUTTON_APPEARANCES.map((appearance) =>
          BUTTON_STATES.map(({ name, disabled, disabledFocusable }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {BUTTON_SIZES.map((size) => (
                <td key={size}>
                  <Button
                    appearance={appearance}
                    size={size}
                    disabled={disabled}
                    disabledFocusable={disabledFocusable}
                    icon={icon}
                  >
                    Button
                  </Button>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
