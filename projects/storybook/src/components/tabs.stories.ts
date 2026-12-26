import {
  FuiTab,
  FuiTabList,
  type FuiTabListAppearance,
  type FuiTabListSize,
} from '@neko3cs/ngx-fluentui-angular/tabs';
import preview from '../../.storybook/preview';

interface TabListArgs {
  appearance: FuiTabListAppearance;
  size: FuiTabListSize;
  vertical: boolean;
  disabled: boolean;
}

const meta = preview.type<{ args: TabListArgs }>().meta({
  title: 'Components/TabList',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/tabs` (`FuiTabList`, `FuiTab`, `FuiTabIcon`).',
      },
    },
  },
  args: {
    appearance: 'transparent',
    size: 'medium',
    vertical: false,
    disabled: false,
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['transparent', 'subtle', 'subtle-circular', 'filled-circular'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    vertical: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiTabList, FuiTab] },
    props: args,
    template: `
      <fui-tab-list
        [appearance]="appearance"
        [size]="size"
        [vertical]="vertical"
        [disabled]="disabled"
        selectedValue="overview"
        aria-label="Sections"
      >
        <button fuiTab value="overview">Overview</button>
        <button fuiTab value="activity">Activity</button>
        <button fuiTab value="members" disabled>Members</button>
        <button fuiTab value="settings">Settings</button>
      </fui-tab-list>
    `,
  }),
});

export const Default = meta.story();

export const Appearances = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiTabList, FuiTab] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <fui-tab-list appearance="transparent" selectedValue="overview" aria-label="Transparent">
          <button fuiTab value="overview">Transparent</button>
          <button fuiTab value="activity">Activity</button>
          <button fuiTab value="settings">Settings</button>
        </fui-tab-list>
        <fui-tab-list appearance="subtle" selectedValue="overview" aria-label="Subtle">
          <button fuiTab value="overview">Subtle</button>
          <button fuiTab value="activity">Activity</button>
          <button fuiTab value="settings">Settings</button>
        </fui-tab-list>
        <fui-tab-list appearance="subtle-circular" selectedValue="overview" aria-label="Subtle circular">
          <button fuiTab value="overview">Subtle circular</button>
          <button fuiTab value="activity">Activity</button>
          <button fuiTab value="settings">Settings</button>
        </fui-tab-list>
        <fui-tab-list appearance="filled-circular" selectedValue="overview" aria-label="Filled circular">
          <button fuiTab value="overview">Filled circular</button>
          <button fuiTab value="activity">Activity</button>
          <button fuiTab value="settings">Settings</button>
        </fui-tab-list>
      </div>
    `,
  }),
});
