import { Switch, type SwitchProps } from '@fluentui/react-components';
import { SWITCH_LABEL_POSITIONS, SWITCH_STATES } from './switch-options';

export type ReactSwitchPlaygroundProps = Pick<SwitchProps, 'labelPosition' | 'disabled'> & {
  label: string;
};

export function ReactSwitchPlayground({ label, ...props }: ReactSwitchPlaygroundProps) {
  return <Switch {...props} label={label || undefined} />;
}

export function ReactSwitchMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SWITCH_LABEL_POSITIONS.map((labelPosition) => (
            <th key={labelPosition} scope="col">
              {labelPosition}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SWITCH_STATES.map(({ name, checked, disabled }) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {SWITCH_LABEL_POSITIONS.map((labelPosition) => (
              <td key={labelPosition}>
                <Switch
                  label="Switch"
                  labelPosition={labelPosition}
                  defaultChecked={checked}
                  disabled={disabled}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
