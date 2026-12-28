import { Radio, RadioGroup, type RadioGroupProps } from '@fluentui/react-components';
import { RADIO_LAYOUTS, RADIO_OPTIONS, RADIO_STATES } from './radio-options';

export type ReactRadioPlaygroundProps = Pick<RadioGroupProps, 'layout' | 'disabled'>;

export function ReactRadioPlayground({ layout, disabled }: ReactRadioPlaygroundProps) {
  return (
    <RadioGroup
      aria-label="Favorite fruit"
      layout={layout}
      disabled={disabled}
      defaultValue="apple"
    >
      {RADIO_OPTIONS.map((option) => (
        <Radio
          key={option.value}
          value={option.value}
          label={option.label}
          disabled={option.disabled || undefined}
        />
      ))}
    </RadioGroup>
  );
}

export function ReactRadioMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {RADIO_STATES.map((state) => (
            <th key={state.name} scope="col">
              {state.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {RADIO_LAYOUTS.map((layout) => (
          <tr key={layout}>
            <th scope="row">{layout}</th>
            {RADIO_STATES.map((state) => (
              <td key={state.name}>
                <RadioGroup
                  aria-label={`${layout} ${state.name}`}
                  layout={layout}
                  disabled={state.disabled}
                  defaultValue="apple"
                >
                  {RADIO_OPTIONS.map((option) => (
                    <Radio
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      disabled={option.disabled || undefined}
                    />
                  ))}
                </RadioGroup>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
