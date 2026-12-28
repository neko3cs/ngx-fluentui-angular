import { Checkbox, type CheckboxProps } from '@fluentui/react-components';
import { useState } from 'react';
import { CHECKBOX_SHAPES, CHECKBOX_SIZES, CHECKBOX_STATES } from './checkbox-options';

export type ReactCheckboxPlaygroundProps = Pick<
  CheckboxProps,
  'size' | 'shape' | 'labelPosition' | 'disabled'
> & {
  label: string;
  indeterminate: boolean;
};

export function ReactCheckboxPlayground({
  label,
  indeterminate,
  ...props
}: ReactCheckboxPlaygroundProps) {
  const [checked, setChecked] = useState(false);

  return (
    <Checkbox
      {...props}
      label={label || undefined}
      checked={indeterminate ? 'mixed' : checked}
      onChange={(_, data) => setChecked(data.checked === true)}
    />
  );
}

export function ReactCheckboxMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {CHECKBOX_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {CHECKBOX_SHAPES.map((shape) =>
          CHECKBOX_STATES.map(({ name, checked, indeterminate, disabled }) => (
            <tr key={`${shape} ${name}`}>
              <th scope="row">
                {shape} / {name}
              </th>
              {CHECKBOX_SIZES.map((size) => (
                <td key={size}>
                  <Checkbox
                    label="Checkbox"
                    shape={shape}
                    size={size}
                    defaultChecked={indeterminate ? 'mixed' : checked}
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
