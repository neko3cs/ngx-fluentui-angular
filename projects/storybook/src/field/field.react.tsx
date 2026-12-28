import { Field, Input, type FieldProps } from '@fluentui/react-components';
import { FIELD_ORIENTATIONS, FIELD_SIZES, FIELD_STATES } from './field-options';

export type ReactFieldPlaygroundProps = Pick<FieldProps, 'size' | 'orientation' | 'required'> & {
  label: string;
  hint: string;
  validationState: 'none' | 'error' | 'warning' | 'success';
  validationMessage: string;
};

export function ReactFieldPlayground({
  label,
  hint,
  validationState,
  validationMessage,
  ...props
}: ReactFieldPlaygroundProps) {
  return (
    <Field
      {...props}
      label={label || undefined}
      hint={hint || undefined}
      validationState={validationState}
      validationMessage={validationMessage || undefined}
    >
      <Input placeholder="Placeholder" />
    </Field>
  );
}

export function ReactFieldMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {FIELD_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {FIELD_ORIENTATIONS.map((orientation) =>
          FIELD_STATES.map(({ name, required, validationState, validationMessage, hint }) => (
            <tr key={`${orientation} ${name}`}>
              <th scope="row">
                {orientation} / {name}
              </th>
              {FIELD_SIZES.map((size) => (
                <td key={size}>
                  <Field
                    label="Example field"
                    size={size}
                    orientation={orientation}
                    required={required}
                    validationState={validationState}
                    validationMessage={validationMessage || undefined}
                    hint={hint || undefined}
                  >
                    <Input placeholder="Placeholder" />
                  </Field>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
