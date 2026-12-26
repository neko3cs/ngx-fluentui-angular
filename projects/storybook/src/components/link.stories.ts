import { FuiLink, type FuiLinkAppearance } from '@neko3cs/ngx-fluentui-angular/link';
import preview from '../../.storybook/preview';

interface LinkArgs {
  label: string;
  appearance: FuiLinkAppearance;
  inline: boolean;
  disabled: boolean;
  disabledFocusable: boolean;
}

const meta = preview.type<{ args: LinkArgs }>().meta({
  title: 'Components/Link',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/link` (`FuiLink` on `a[fuiLink]` or `button[fuiLink]`).',
      },
    },
  },
  args: {
    label: 'Fluent 2 Link',
    appearance: 'default',
    inline: false,
    disabled: false,
    disabledFocusable: false,
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'inline-radio', options: ['default', 'subtle'] },
    inline: { control: 'boolean' },
    disabled: { control: 'boolean' },
    disabledFocusable: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiLink] },
    props: args,
    template: `
      <a
        fuiLink
        href="https://react.fluentui.dev"
        target="_blank"
        rel="noopener noreferrer"
        [appearance]="appearance"
        [inline]="inline"
        [disabled]="disabled"
        [disabledFocusable]="disabledFocusable"
      >
        {{ label }}
      </a>
    `,
  }),
});

export const Default = meta.story();

export const Variants = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiLink] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; gap: 16px; align-items: center;">
          <a fuiLink href="https://react.fluentui.dev" target="_blank" rel="noopener noreferrer">Default</a>
          <a fuiLink appearance="subtle" href="https://react.fluentui.dev" target="_blank" rel="noopener noreferrer">Subtle</a>
          <button fuiLink type="button">Button link</button>
          <a fuiLink href="#disabled" disabled>Disabled</a>
          <a fuiLink href="#disabled-focusable" disabledFocusable>Disabled focusable</a>
        </div>
        <p style="margin: 0;">
          Links inside body text use
          <a fuiLink inline href="https://react.fluentui.dev" target="_blank" rel="noopener noreferrer">inline styling</a>
          for clarity.
        </p>
      </div>
    `,
  }),
});
