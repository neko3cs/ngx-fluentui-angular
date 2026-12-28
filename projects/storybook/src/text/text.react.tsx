import { Text, type TextProps } from '@fluentui/react-components';
import { TEXT_FONTS, TEXT_SIZES, TEXT_WEIGHTS } from './text-options';

export type ReactTextPlaygroundProps = Pick<
  TextProps,
  | 'size'
  | 'weight'
  | 'font'
  | 'align'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'truncate'
  | 'wrap'
  | 'block'
> & {
  text: string;
};

export function ReactTextPlayground({ text, ...props }: ReactTextPlaygroundProps) {
  return <Text {...props}>{text}</Text>;
}

export function ReactTextMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {TEXT_WEIGHTS.map((weight) => (
            <th key={weight} scope="col">
              {weight}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {TEXT_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            {TEXT_WEIGHTS.map((weight) => (
              <td key={weight}>
                <Text size={size} weight={weight}>
                  Ag 123
                </Text>
              </td>
            ))}
          </tr>
        ))}
        {TEXT_FONTS.map((font) => (
          <tr key={font}>
            <th scope="row">font: {font}</th>
            <td colSpan={TEXT_WEIGHTS.length}>
              <Text font={font}>The quick brown fox 0123456789</Text>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
