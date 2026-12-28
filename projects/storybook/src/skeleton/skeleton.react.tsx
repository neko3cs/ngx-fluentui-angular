import {
  Skeleton,
  SkeletonItem,
  type SkeletonItemProps,
  type SkeletonProps,
} from '@fluentui/react-components';
import {
  SKELETON_ANIMATIONS,
  SKELETON_APPEARANCES,
  SKELETON_SHAPES,
  SKELETON_SIZES,
} from './skeleton-options';

export type ReactSkeletonPlaygroundProps = Pick<SkeletonProps, 'animation' | 'appearance'> &
  Pick<SkeletonItemProps, 'shape' | 'size'>;

export function ReactSkeletonPlayground({
  animation,
  appearance,
  shape,
  size,
}: ReactSkeletonPlaygroundProps) {
  return (
    <Skeleton animation={animation} appearance={appearance}>
      <SkeletonItem shape={shape} size={size} />
    </Skeleton>
  );
}

export function ReactSkeletonMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SKELETON_SHAPES.map((shape) => (
            <th key={shape} scope="col">
              {shape}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SKELETON_ANIMATIONS.map((animation) =>
          SKELETON_APPEARANCES.map((appearance) => (
            <tr key={`${animation} ${appearance}`}>
              <th scope="row">
                {animation} / {appearance}
              </th>
              {SKELETON_SHAPES.map((shape) => (
                <td key={shape} style={{ minWidth: '120px' }}>
                  <Skeleton animation={animation} appearance={appearance}>
                    <SkeletonItem shape={shape} size={32} />
                  </Skeleton>
                </td>
              ))}
            </tr>
          )),
        )}
        {SKELETON_SIZES.map((size) => (
          <tr key={`size-${size}`}>
            <th scope="row">size: {size}</th>
            {SKELETON_SHAPES.map((shape) => (
              <td key={shape} style={{ minWidth: '120px' }}>
                <Skeleton>
                  <SkeletonItem shape={shape} size={size} />
                </Skeleton>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
