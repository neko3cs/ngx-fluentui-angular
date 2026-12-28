import { Slider, type SliderProps } from '@fluentui/react-components';
import { SLIDER_SIZES, SLIDER_STATES } from './slider-options';

export type ReactSliderPlaygroundProps = Pick<
  SliderProps,
  'size' | 'vertical' | 'min' | 'max' | 'step' | 'disabled'
>;

export function ReactSliderPlayground({ step, ...props }: ReactSliderPlaygroundProps) {
  return (
    <Slider
      {...props}
      aria-label="Slider"
      defaultValue={50}
      step={step && step > 0 ? step : undefined}
    />
  );
}

export function ReactSliderMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SLIDER_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SLIDER_STATES.map(({ name, value, step, vertical, disabled }) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {SLIDER_SIZES.map((size) => (
              <td key={size}>
                <Slider
                  aria-label={`${name} ${size}`}
                  size={size}
                  defaultValue={value}
                  step={step}
                  vertical={vertical}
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
