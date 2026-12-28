import { Label, type LabelProps } from '@fluentui/react-components';
import { LABEL_SIZES, LABEL_STATES, LABEL_WEIGHTS } from './label-options';

export type ReactLabelPlaygroundProps = Pick<
  LabelProps,
  'size' | 'weight' | 'required' | 'disabled'
> & {
  text: string;
};

export function ReactLabelPlayground({ text, ...props }: ReactLabelPlaygroundProps) {
  return <Label {...props}>{text}</Label>;
}

export function ReactLabelMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {LABEL_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {LABEL_WEIGHTS.map((weight) =>
          LABEL_STATES.map(({ name, required, disabled }) => (
            <tr key={`${weight} ${name}`}>
              <th scope="row">
                {weight} / {name}
              </th>
              {LABEL_SIZES.map((size) => (
                <td key={size}>
                  <Label size={size} weight={weight} required={required} disabled={disabled}>
                    Label text
                  </Label>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
