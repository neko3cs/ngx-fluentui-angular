import {
  AlphaSlider,
  ColorArea,
  ColorPicker,
  ColorSlider,
  type ColorPickerProps,
} from '@fluentui/react-components';
import { useState } from 'react';
import { COLOR_PICKER_SHAPES } from './color-picker-options';

export type ReactColorPickerPlaygroundProps = Pick<ColorPickerProps, 'shape'> & {
  transparency: boolean;
};

export function ReactColorPickerPlayground({
  shape,
  transparency,
}: ReactColorPickerPlaygroundProps) {
  const [color, setColor] = useState<{ h: number; s: number; v: number; a?: number }>({
    h: 207,
    s: 0.9,
    v: 0.85,
    a: 0.8,
  });
  return (
    <ColorPicker shape={shape} color={color} onColorChange={(_, data) => setColor(data.color)}>
      <ColorArea />
      <ColorSlider />
      <AlphaSlider transparency={transparency} />
    </ColorPicker>
  );
}

export function ReactColorPickerMatrix() {
  const initial = { h: 207, s: 0.85, v: 0.9, a: 0.75 };
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {COLOR_PICKER_SHAPES.map((shape) => (
            <th key={shape} scope="col">
              {shape}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Picker</th>
          {COLOR_PICKER_SHAPES.map((shape) => (
            <td key={shape}>
              <ColorPicker shape={shape} color={initial}>
                <ColorArea />
                <ColorSlider />
                <AlphaSlider />
              </ColorPicker>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
