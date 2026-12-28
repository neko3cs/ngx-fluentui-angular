import { Link, type LinkProps } from '@fluentui/react-components';
import { LINK_APPEARANCES, LINK_STATES } from './link-options';

export type ReactLinkPlaygroundProps = Pick<
  LinkProps,
  'appearance' | 'inline' | 'disabled' | 'disabledFocusable'
> & {
  text: string;
  asButton: boolean;
};

export function ReactLinkPlayground({ text, asButton, ...props }: ReactLinkPlaygroundProps) {
  const link = asButton ? (
    <Link {...props}>{text}</Link>
  ) : (
    <Link {...props} href="#link" onClick={(event) => event.preventDefault()}>
      {text}
    </Link>
  );

  return props.inline ? <p>This is an {link} inside a paragraph.</p> : link;
}

export function ReactLinkMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          <th scope="col">anchor</th>
          <th scope="col">button</th>
        </tr>
      </thead>
      <tbody>
        {LINK_APPEARANCES.map((appearance) =>
          LINK_STATES.map(({ name, inline, disabled, disabledFocusable }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              <td>
                <Link
                  href="#link"
                  appearance={appearance}
                  inline={inline}
                  disabled={disabled}
                  disabledFocusable={disabledFocusable}
                  onClick={(event) => event.preventDefault()}
                >
                  Link text
                </Link>
              </td>
              <td>
                <Link
                  appearance={appearance}
                  inline={inline}
                  disabled={disabled}
                  disabledFocusable={disabledFocusable}
                >
                  Button link
                </Link>
              </td>
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
