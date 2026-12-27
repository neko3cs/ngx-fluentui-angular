import { ColorSwatch, SwatchPicker, type SwatchPickerProps } from '@fluentui/react-components';
import { useState } from 'react';
import { SWATCH_COLORS, SWATCH_SHAPES, SWATCH_SIZES } from './swatch-picker-options';

export type ReactSwatchPickerPlaygroundProps = Pick<
  SwatchPickerProps,
  'size' | 'shape' | 'spacing'
>;

export function ReactSwatchPickerPlayground(props: ReactSwatchPickerPlaygroundProps) {
  const [selected, setSelected] = useState('blue');
  return (
    <SwatchPicker
      {...props}
      selectedValue={selected}
      onSelectionChange={(_, data) => setSelected(data.selectedValue)}
      aria-label="SwatchPicker"
    >
      {SWATCH_COLORS.map((item) => (
        <ColorSwatch
          key={item.value}
          color={item.color}
          value={item.value}
          aria-label={item.label}
        />
      ))}
    </SwatchPicker>
  );
}

export function ReactSwatchPickerMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SWATCH_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SWATCH_SHAPES.map((shape) => (
          <tr key={shape}>
            <th scope="row">{shape}</th>
            {SWATCH_SIZES.map((size) => (
              <td key={size}>
                <SwatchPicker
                  size={size}
                  shape={shape}
                  defaultSelectedValue="blue"
                  aria-label={`${shape} ${size}`}
                >
                  {SWATCH_COLORS.map((item) => (
                    <ColorSwatch
                      key={item.value}
                      color={item.color}
                      value={item.value}
                      aria-label={item.label}
                    />
                  ))}
                </SwatchPicker>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
