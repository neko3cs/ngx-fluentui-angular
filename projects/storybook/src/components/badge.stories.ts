import {
  FuiBadge,
  type FuiBadgeAppearance,
  type FuiBadgeColor,
  type FuiBadgeShape,
  type FuiBadgeSize,
  FuiCounterBadge,
  FuiPresenceBadge,
} from '@neko3cs/ngx-fluentui-angular/badge';
import preview from '../../.storybook/preview';

interface BadgeArgs {
  label: string;
  appearance: FuiBadgeAppearance;
  color: FuiBadgeColor;
  shape: FuiBadgeShape;
  size: FuiBadgeSize;
}

const meta = preview.type<{ args: BadgeArgs }>().meta({
  title: 'Components/Badge',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/badge` (`FuiBadge`, `FuiCounterBadge`, `FuiPresenceBadge`).',
      },
    },
  },
  args: {
    label: 'Badge',
    appearance: 'filled',
    color: 'brand',
    shape: 'circular',
    size: 'medium',
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'inline-radio', options: ['filled', 'ghost', 'outline', 'tint'] },
    color: {
      control: 'select',
      options: [
        'brand',
        'danger',
        'important',
        'informative',
        'severe',
        'subtle',
        'success',
        'warning',
      ],
    },
    shape: { control: 'inline-radio', options: ['circular', 'rounded', 'square'] },
    size: {
      control: 'select',
      options: ['tiny', 'extra-small', 'small', 'medium', 'large', 'extra-large'],
    },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiBadge] },
    props: args,
    template: `
      <fui-badge [appearance]="appearance" [color]="color" [shape]="shape" [size]="size">
        {{ label }}
      </fui-badge>
    `,
  }),
});

export const Default = meta.story();

export const Colors = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiBadge] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
        <fui-badge appearance="filled" color="brand">Brand</fui-badge>
        <fui-badge appearance="filled" color="danger">Danger</fui-badge>
        <fui-badge appearance="filled" color="important">Important</fui-badge>
        <fui-badge appearance="filled" color="informative">Informative</fui-badge>
        <fui-badge appearance="filled" color="severe">Severe</fui-badge>
        <fui-badge appearance="filled" color="subtle">Subtle</fui-badge>
        <fui-badge appearance="filled" color="success">Success</fui-badge>
        <fui-badge appearance="filled" color="warning">Warning</fui-badge>
      </div>
    `,
  }),
});

export const CounterAndPresence = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiCounterBadge, FuiPresenceBadge] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div style="display: flex; gap: 12px; align-items: center;">
          <fui-counter-badge [count]="5" />
          <fui-counter-badge [count]="120" color="danger" />
          <fui-counter-badge [count]="0" showZero color="informative" />
          <fui-counter-badge dot />
        </div>
        <div style="display: flex; gap: 12px; align-items: center;">
          <fui-presence-badge size="large" status="available" />
          <fui-presence-badge size="large" status="away" />
          <fui-presence-badge size="large" status="busy" />
          <fui-presence-badge size="large" status="do-not-disturb" />
          <fui-presence-badge size="large" status="offline" />
          <fui-presence-badge size="large" status="out-of-office" />
        </div>
      </div>
    `,
  }),
});
