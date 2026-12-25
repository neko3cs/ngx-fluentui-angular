import { Input, type InputProps } from '@fluentui/react-components';
import { INPUT_APPEARANCES, INPUT_SIZES, INPUT_STATES } from './input-options';

export type ReactInputPlaygroundProps = Pick<
  InputProps,
  'appearance' | 'size' | 'type' | 'placeholder' | 'disabled'
> & {
  readonly: boolean;
  invalid: boolean;
  contentBefore: string;
  contentAfter: string;
};

export function ReactInputPlayground({
  readonly,
  invalid,
  contentBefore,
  contentAfter,
  ...props
}: ReactInputPlaygroundProps) {
  return (
    <Input
      {...props}
      aria-label="Input"
      readOnly={readonly}
      aria-invalid={invalid || undefined}
      contentBefore={contentBefore || undefined}
      contentAfter={contentAfter || undefined}
    />
  );
}

export function ReactInputMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {INPUT_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {INPUT_APPEARANCES.map((appearance) =>
          INPUT_STATES.map(({ name, value, disabled, readonly, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {INPUT_SIZES.map((size) => (
                <td key={size}>
                  <Input
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    placeholder="Placeholder"
                    defaultValue={value}
                    disabled={disabled}
                    readOnly={readonly}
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
