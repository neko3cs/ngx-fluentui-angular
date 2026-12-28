import { ProgressBar, type ProgressBarProps } from '@fluentui/react-components';
import {
  PROGRESS_COLORS,
  PROGRESS_SHAPES,
  PROGRESS_STATES,
  PROGRESS_THICKNESSES,
} from './progress-options';

export type ReactProgressPlaygroundProps = Pick<
  ProgressBarProps,
  'thickness' | 'shape' | 'color'
> & {
  indeterminate: boolean;
  value: number;
};

export function ReactProgressPlayground({
  indeterminate,
  value,
  ...props
}: ReactProgressPlaygroundProps) {
  return <ProgressBar {...props} aria-label="Progress" value={indeterminate ? undefined : value} />;
}

export function ReactProgressMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {PROGRESS_THICKNESSES.map((thickness) => (
            <th key={thickness} scope="col">
              {thickness}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {PROGRESS_COLORS.map((color) =>
          PROGRESS_STATES.map(({ name, value }) => (
            <tr key={`${color} ${name}`}>
              <th scope="row">
                {color} / {name}
              </th>
              {PROGRESS_THICKNESSES.map((thickness) => (
                <td key={thickness} style={{ minWidth: '160px' }}>
                  <ProgressBar
                    aria-label={`${color} ${name} ${thickness}`}
                    color={color}
                    thickness={thickness}
                    value={value}
                  />
                </td>
              ))}
            </tr>
          )),
        )}
        {PROGRESS_SHAPES.map((shape) => (
          <tr key={`shape-${shape}`}>
            <th scope="row">shape: {shape}</th>
            {PROGRESS_THICKNESSES.map((thickness) => (
              <td key={thickness} style={{ minWidth: '160px' }}>
                <ProgressBar
                  aria-label={`${shape} ${thickness}`}
                  shape={shape}
                  thickness={thickness}
                  value={0.6}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
