import { Badge, type BadgeProps } from '@fluentui/react-components';
import { BADGE_APPEARANCES, BADGE_COLORS, BADGE_SHAPES, BADGE_SIZES } from './badge-options';

export type ReactBadgePlaygroundProps = Pick<
  BadgeProps,
  'appearance' | 'color' | 'shape' | 'size'
> & {
  text: string;
};

export function ReactBadgePlayground({ text, ...props }: ReactBadgePlaygroundProps) {
  return <Badge {...props}>{text}</Badge>;
}

export function ReactBadgeMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {BADGE_APPEARANCES.map((appearance) => (
            <th key={appearance} scope="col">
              {appearance}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {BADGE_COLORS.map((color) => (
          <tr key={color}>
            <th scope="row">{color}</th>
            {BADGE_APPEARANCES.map((appearance) => (
              <td key={appearance}>
                <Badge appearance={appearance} color={color}>
                  99+
                </Badge>
              </td>
            ))}
          </tr>
        ))}
        {BADGE_SHAPES.map((shape) => (
          <tr key={`shape-${shape}`}>
            <th scope="row">shape: {shape}</th>
            {BADGE_SIZES.slice(2).map((size) => (
              <td key={size}>
                <Badge shape={shape} size={size}>
                  {size}
                </Badge>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
