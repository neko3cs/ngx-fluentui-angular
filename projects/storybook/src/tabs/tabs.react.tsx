import { Tab, TabList, type TabListProps } from '@fluentui/react-components';
import { TABS, TABS_APPEARANCES, TABS_SIZES } from './tabs-options';

const icon = (
  <svg viewBox="0 0 20 20" width="1em" height="1em" fill="currentColor" aria-hidden="true">
    <path d="M9 3h2v6h6v2h-6v6H9v-6H3V9h6z" />
  </svg>
);

const tabs = TABS.map(({ value, disabled }) => (
  <Tab key={value} value={value} disabled={disabled} icon={icon}>
    {value}
  </Tab>
));

export type ReactTabsPlaygroundProps = Required<
  Pick<TabListProps, 'appearance' | 'size' | 'vertical' | 'disabled' | 'selectTabOnFocus'>
>;

export function ReactTabsPlayground(props: ReactTabsPlaygroundProps) {
  return (
    <TabList {...props} defaultSelectedValue="first" aria-label="Tabs">
      {tabs}
    </TabList>
  );
}

export function ReactTabsMatrix() {
  return (
    <>
      {TABS_APPEARANCES.map((appearance) => (
        <div key={appearance} className="sb-tabs">
          {TABS_SIZES.map((size) => (
            <TabList
              key={size}
              appearance={appearance}
              size={size}
              defaultSelectedValue="first"
              aria-label={`${appearance} ${size}`}
            >
              {tabs}
            </TabList>
          ))}
          <TabList
            appearance={appearance}
            defaultSelectedValue="first"
            disabled
            aria-label={`${appearance} disabled`}
          >
            {tabs}
          </TabList>
          <div>
            {TABS_SIZES.map((size) => (
              <TabList
                key={size}
                appearance={appearance}
                size={size}
                vertical
                defaultSelectedValue="first"
                aria-label={`${appearance} ${size} vertical`}
              >
                {tabs}
              </TabList>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
