import { Rating, RatingDisplay, type RatingProps } from '@fluentui/react-components';
import { RATING_COLORS, RATING_SIZES } from './rating-options';

export type ReactRatingPlaygroundProps = Pick<RatingProps, 'color' | 'size' | 'step' | 'max'> & {
  value: number;
};

export function ReactRatingPlayground({ value, ...props }: ReactRatingPlaygroundProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <Rating {...props} defaultValue={value} aria-label="Rating" />
      <RatingDisplay
        color={props.color}
        size={props.size}
        max={props.max}
        value={value}
        count={128}
      />
    </div>
  );
}

export function ReactRatingMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {RATING_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {RATING_COLORS.map((color) => (
          <tr key={`rating-${color}`}>
            <th scope="row">Rating / {color}</th>
            {RATING_SIZES.map((size) => (
              <td key={size}>
                <Rating
                  aria-label={`Rating ${color} ${size}`}
                  color={color}
                  size={size}
                  step={0.5}
                  defaultValue={3.5}
                />
              </td>
            ))}
          </tr>
        ))}
        {RATING_COLORS.map((color) => (
          <tr key={`display-${color}`}>
            <th scope="row">Display / {color}</th>
            {RATING_SIZES.map((size) => (
              <td key={size}>
                <RatingDisplay color={color} size={size} value={3.5} count={42} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
