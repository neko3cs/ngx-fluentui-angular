import { Image, type ImageProps } from '@fluentui/react-components';
import { IMAGE_FITS, IMAGE_SAMPLE_SRC, IMAGE_SHAPES } from './image-options';

export type ReactImagePlaygroundProps = Pick<
  ImageProps,
  'fit' | 'shape' | 'bordered' | 'shadow' | 'block'
>;

export function ReactImagePlayground(props: ReactImagePlaygroundProps) {
  return (
    <div style={{ width: '160px', height: '160px' }}>
      <Image {...props} src={IMAGE_SAMPLE_SRC} alt="Sample landscape" />
    </div>
  );
}

export function ReactImageMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {IMAGE_SHAPES.map((shape) => (
            <th key={shape} scope="col">
              {shape}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {IMAGE_FITS.map((fit) => (
          <tr key={fit}>
            <th scope="row">fit: {fit}</th>
            {IMAGE_SHAPES.map((shape) => (
              <td key={shape}>
                <div style={{ width: '96px', height: '96px', overflow: 'hidden' }}>
                  <Image
                    src={IMAGE_SAMPLE_SRC}
                    alt={`${fit} ${shape}`}
                    fit={fit}
                    shape={shape}
                    bordered
                    shadow
                  />
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
