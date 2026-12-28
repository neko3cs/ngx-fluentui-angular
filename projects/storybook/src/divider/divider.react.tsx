import { Divider, type DividerProps } from '@fluentui/react-components';
import { DIVIDER_ALIGN_CONTENTS, DIVIDER_APPEARANCES, DIVIDER_STATES } from './divider-options';

export type ReactDividerPlaygroundProps = Pick<
  DividerProps,
  'appearance' | 'alignContent' | 'inset' | 'vertical'
> & {
  label: string;
};

export function ReactDividerPlayground({ label, vertical, ...props }: ReactDividerPlaygroundProps) {
  return (
    <div style={vertical ? { display: 'flex', height: '120px' } : { width: '100%' }}>
      <Divider {...props} vertical={vertical}>
        {label || undefined}
      </Divider>
    </div>
  );
}

export function ReactDividerMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {DIVIDER_ALIGN_CONTENTS.map((alignContent) => (
            <th key={alignContent} scope="col">
              {alignContent}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {DIVIDER_APPEARANCES.map((appearance) =>
          DIVIDER_STATES.map(({ name, label, inset, vertical }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {DIVIDER_ALIGN_CONTENTS.map((alignContent) => (
                <td key={alignContent}>
                  <div
                    style={
                      vertical
                        ? { display: 'flex', height: '64px', justifyContent: 'center' }
                        : { width: '160px' }
                    }
                  >
                    <Divider
                      appearance={appearance}
                      alignContent={alignContent}
                      inset={inset}
                      vertical={vertical}
                    >
                      {label || undefined}
                    </Divider>
                  </div>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
