import { SearchBox, type SearchBoxProps } from '@fluentui/react-components';
import { SEARCH_APPEARANCES, SEARCH_SIZES, SEARCH_STATES } from './search-options';

export type ReactSearchPlaygroundProps = Pick<
  SearchBoxProps,
  'appearance' | 'size' | 'placeholder' | 'disabled'
> & {
  readonly: boolean;
  invalid: boolean;
  contentBefore: string;
  contentAfter: string;
};

export function ReactSearchPlayground({
  readonly,
  invalid,
  contentBefore,
  contentAfter,
  ...props
}: ReactSearchPlaygroundProps) {
  return (
    <SearchBox
      {...props}
      aria-label="SearchBox"
      readOnly={readonly}
      aria-invalid={invalid || undefined}
      contentBefore={contentBefore || undefined}
      contentAfter={contentAfter || undefined}
    />
  );
}

export function ReactSearchMatrix() {
  return (
    <table className="sb-matrix">
      <thead>
        <tr>
          <td />
          {SEARCH_SIZES.map((size) => (
            <th key={size} scope="col">
              {size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SEARCH_APPEARANCES.map((appearance) =>
          SEARCH_STATES.map(({ name, value, disabled, readonly, invalid }) => (
            <tr key={`${appearance} ${name}`}>
              <th scope="row">
                {appearance} / {name}
              </th>
              {SEARCH_SIZES.map((size) => (
                <td key={size}>
                  <SearchBox
                    aria-label={`${appearance} ${name} ${size}`}
                    appearance={appearance}
                    size={size}
                    placeholder="Search"
                    defaultValue={value}
                    disabled={disabled}
                    readOnly={readonly}
                    aria-invalid={invalid || undefined}
                  />
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}
