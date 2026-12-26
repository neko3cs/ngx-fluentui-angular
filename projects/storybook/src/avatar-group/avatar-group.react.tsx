import {
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupPopover,
  type AvatarGroupPopoverProps,
  type AvatarGroupProps,
} from '@fluentui/react-components';
import { AVATAR_GROUP_LAYOUTS, AVATAR_SIZES, NAMES } from './avatar-group-options';

export type ReactAvatarGroupPlaygroundProps = Pick<AvatarGroupProps, 'layout' | 'size'> &
  Pick<AvatarGroupPopoverProps, 'indicator'>;

export function ReactAvatarGroupPlayground({
  layout,
  size,
  indicator,
}: ReactAvatarGroupPlaygroundProps) {
  return (
    <AvatarGroup aria-label="Members" layout={layout} size={size}>
      {NAMES.slice(0, 3).map((name) => (
        <AvatarGroupItem key={name} name={name} />
      ))}
      <AvatarGroupPopover indicator={indicator}>
        {(layout === 'pie' ? NAMES : NAMES.slice(3)).map((name) => (
          <AvatarGroupItem key={name} name={name} />
        ))}
      </AvatarGroupPopover>
    </AvatarGroup>
  );
}

export function ReactAvatarGroupMatrix() {
  return (
    <table className="sb-matrix">
      <tbody>
        {AVATAR_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            {AVATAR_GROUP_LAYOUTS.map((layout) => (
              <td key={layout}>
                <ReactAvatarGroupPlayground layout={layout} size={size} />
              </td>
            ))}
            <td>
              <ReactAvatarGroupPlayground indicator="icon" size={size} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
