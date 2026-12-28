import { Button, Tooltip, type TooltipProps } from '@fluentui/react-components';
import {
  TOOLTIP_APPEARANCES,
  TOOLTIP_MATRIX_POSITIONS,
  type TooltipPositioning,
} from './tooltip-options';

export type ReactTooltipPlaygroundProps = Pick<
  TooltipProps,
  'appearance' | 'relationship' | 'withArrow'
> & {
  content: string;
  positioning: TooltipPositioning;
};

export function ReactTooltipPlayground({
  content,
  positioning,
  ...props
}: ReactTooltipPlaygroundProps) {
  return (
    <div className="sb-popover">
      <Tooltip {...props} content={content} positioning={positioning}>
        <Button>Hover or focus me</Button>
      </Tooltip>
    </div>
  );
}

export function ReactTooltipMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TOOLTIP_MATRIX_POSITIONS.map((positioning) => (
            <th key={positioning} scope="col">
              {positioning}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TOOLTIP_APPEARANCES.map((appearance) =>
          [false, true].map((withArrow) => (
            <tr key={`${appearance} ${withArrow}`}>
              <th scope="row">
                {appearance} / {withArrow ? 'with arrow' : 'no arrow'}
              </th>
              {TOOLTIP_MATRIX_POSITIONS.map((positioning) => (
                <td key={positioning}>
                  <Tooltip
                    content={`${appearance} (${positioning})`}
                    relationship="description"
                    appearance={appearance}
                    positioning={positioning}
                    withArrow={withArrow}
                  >
                    <Button size="small">{positioning}</Button>
                  </Tooltip>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
