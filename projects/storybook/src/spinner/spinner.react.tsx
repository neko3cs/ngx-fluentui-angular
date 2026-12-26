import { Spinner, type SpinnerProps } from '@fluentui/react-components';
import { SPINNER_LABEL_POSITIONS, SPINNER_SIZES } from './spinner-options';

export type ReactSpinnerPlaygroundProps = Required<
  Pick<SpinnerProps, 'appearance' | 'size' | 'labelPosition' | 'delay'>
> & { label: string };

export function ReactSpinnerPlayground({ label, ...props }: ReactSpinnerPlaygroundProps) {
  // Starts the delay again when it changes.
  return <Spinner key={props.delay} {...props} label={label || undefined} />;
}

export function ReactSpinnerMatrix() {
  return (
    <table className="sb-matrix">
      <tbody>
        {SPINNER_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            {SPINNER_LABEL_POSITIONS.map((labelPosition) => (
              <td key={labelPosition}>
                <Spinner size={size} labelPosition={labelPosition} label={labelPosition} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
