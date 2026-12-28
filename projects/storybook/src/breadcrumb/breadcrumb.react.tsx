import {
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  type BreadcrumbProps,
} from '@fluentui/react-components';
import { Fragment } from 'react';
import { BREADCRUMB_ITEMS, BREADCRUMB_SIZES } from './breadcrumb-options';

export type ReactBreadcrumbPlaygroundProps = Pick<BreadcrumbProps, 'size' | 'focusMode'>;

export function ReactBreadcrumbPlayground({ size, focusMode }: ReactBreadcrumbPlaygroundProps) {
  return (
    <Breadcrumb aria-label="Breadcrumb" size={size} focusMode={focusMode}>
      {BREADCRUMB_ITEMS.map((item, index) => (
        <Fragment key={item.id}>
          <BreadcrumbItem>
            <BreadcrumbButton current={item.current} disabled={item.disabled}>
              {item.label}
            </BreadcrumbButton>
          </BreadcrumbItem>
          {index < BREADCRUMB_ITEMS.length - 1 ? <BreadcrumbDivider /> : null}
        </Fragment>
      ))}
    </Breadcrumb>
  );
}

export function ReactBreadcrumbMatrix() {
  return (
    <table className="sb-matrix">
      <tbody>
        {BREADCRUMB_SIZES.map((size) => (
          <tr key={size}>
            <th scope="row">{size}</th>
            <td>
              <Breadcrumb aria-label={`Breadcrumb ${size}`} size={size}>
                {BREADCRUMB_ITEMS.map((item, index) => (
                  <Fragment key={item.id}>
                    <BreadcrumbItem>
                      <BreadcrumbButton current={item.current} disabled={item.disabled}>
                        {item.label}
                      </BreadcrumbButton>
                    </BreadcrumbItem>
                    {index < BREADCRUMB_ITEMS.length - 1 ? <BreadcrumbDivider /> : null}
                  </Fragment>
                ))}
              </Breadcrumb>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
