import { Textarea, type TextareaProps } from '@fluentui/react-components';
import { TEXTAREA_APPEARANCES, TEXTAREA_SIZES, TEXTAREA_STATES } from './textarea-options';

export type ReactTextareaPlaygroundProps = Pick<
  TextareaProps,
  'appearance' | 'size' | 'resize' | 'placeholder' | 'disabled'
> & {
  readonly: boolean;
  invalid: boolean;
};

export function ReactTextareaPlayground({
  readonly,
  invalid,
  ...props
}: ReactTextareaPlaygroundProps) {
  return (
    <Textarea
      {...props}
      aria-label="Textarea"
      readOnly={readonly}
      aria-invalid={invalid || undefined}
    />
  );
}

export function ReactTextareaMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TEXTAREA_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TEXTAREA_APPEARANCES.map((appearance) =>
          TEXTAREA_STATES.map(({ name, value, disabled, readonly, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {TEXTAREA_SIZES.map((size) => (
                <td key={size}>
                  <Textarea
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
