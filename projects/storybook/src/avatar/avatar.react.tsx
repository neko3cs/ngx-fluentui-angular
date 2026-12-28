import { Avatar, type AvatarProps } from '@fluentui/react-components';
import { AVATAR_SIZES, type AvatarPresenceOption } from './avatar-options';

export type ReactAvatarPlaygroundProps = Pick<
  AvatarProps,
  'name' | 'size' | 'shape' | 'color' | 'active' | 'activeAppearance'
> & {
  initials: string;
  presence: AvatarPresenceOption;
  outOfOffice: boolean;
};

export function ReactAvatarPlayground({
  initials,
  presence,
  outOfOffice,
  ...props
}: ReactAvatarPlaygroundProps) {
  return (
    <Avatar
      {...props}
      initials={initials || undefined}
      badge={presence === 'none' ? undefined : { status: presence, outOfOffice }}
    />
  );
}

export function ReactAvatarMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          <th scope="col">neutral</th>
          <th scope="col">brand</th>
          <th scope="col">colorful (square)</th>
          <th scope="col">presence</th>
          <th scope="col">active (ring)</th>
          <th scope="col">active (ring-shadow)</th>
          <th scope="col">inactive</th>
          <th scope="col">icon</th>
        </tr>
      </thead>
      <tbody>
        {AVATAR_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            <td>
              <Avatar name="Katri Athokas" color="neutral" size={size} />
            </td>
            <td>
              <Avatar name="Katri Athokas" color="brand" size={size} />
            </td>
            <td>
              <Avatar name="Katri Athokas" color="colorful" shape="square" size={size} />
            </td>
            <td>
              <Avatar
                name="Katri Athokas"
                color="colorful"
                badge={{ status: 'available' }}
                size={size}
              />
            </td>
            <td>
              <Avatar
                name="Katri Athokas"
                color="brand"
                active="active"
                activeAppearance="ring"
                size={size}
              />
            </td>
            <td>
              <Avatar
                name="Katri Athokas"
                color="brand"
                active="active"
                activeAppearance="ring-shadow"
                size={size}
              />
            </td>
            <td>
              <Avatar name="Katri Athokas" color="brand" active="inactive" size={size} />
            </td>
            <td>
              <Avatar color="neutral" size={size} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
