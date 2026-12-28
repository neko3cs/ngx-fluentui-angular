import { InfoLabel, type InfoLabelProps } from '@fluentui/react-components';
import { INFOLABEL_SIZES, INFOLABEL_STATES, INFOLABEL_WEIGHTS } from './infolabel-options';

export type ReactInfoLabelPlaygroundProps = Pick<
  InfoLabelProps,
  'size' | 'weight' | 'required' | 'disabled'
> & {
  label: string;
  info: string;
};

export function ReactInfoLabelPlayground({
  label,
  info,
  disabled,
  ...props
}: ReactInfoLabelPlaygroundProps) {
  return (
    <InfoLabel {...props} label={{ disabled }} info={info || undefined}>
      {label}
    </InfoLabel>
  );
}

export function ReactInfoLabelMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {INFOLABEL_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {INFOLABEL_WEIGHTS.map((weight) =>
          INFOLABEL_STATES.map(({ name, required, disabled }) => (
            <tr key={`${weight} ${name}`}>
              <th scope="row">
                {weight} / {name}
              </th>
              {INFOLABEL_SIZES.map((size) => (
                <td key={size}>
                  <InfoLabel
                    size={size}
                    weight={weight}
                    required={required}
                    label={{ disabled }}
                    info="This is example information for an InfoLabel."
                  >
                    Example label
                  </InfoLabel>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
