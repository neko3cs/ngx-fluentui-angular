import {
  FuiBreadcrumb,
  FuiBreadcrumbButton,
  FuiBreadcrumbDivider,
  type FuiBreadcrumbFocusMode,
  FuiBreadcrumbItem,
  type FuiBreadcrumbSize,
} from '@neko3cs/ngx-fluentui-angular/breadcrumb';
import preview from '../../.storybook/preview';

interface BreadcrumbArgs {
  size: FuiBreadcrumbSize;
  focusMode: FuiBreadcrumbFocusMode;
}

const meta = preview.type<{ args: BreadcrumbArgs }>().meta({
  title: 'Components/Breadcrumb',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/breadcrumb` (`FuiBreadcrumb`, `FuiBreadcrumbItem`, `FuiBreadcrumbButton`, `FuiBreadcrumbDivider`).',
      },
    },
  },
  args: {
    size: 'medium',
    focusMode: 'tab',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    focusMode: { control: 'inline-radio', options: ['tab', 'arrow'] },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [FuiBreadcrumb, FuiBreadcrumbItem, FuiBreadcrumbButton, FuiBreadcrumbDivider],
    },
    props: args,
    template: `
      <fui-breadcrumb [size]="size" [focusMode]="focusMode" aria-label="Breadcrumb">
        <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button">Home</button></li>
        <li fuiBreadcrumbDivider></li>
        <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button">Components</button></li>
        <li fuiBreadcrumbDivider></li>
        <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button" current>Breadcrumb</button></li>
      </fui-breadcrumb>
    `,
  }),
});

export const Default = meta.story();

export const Sizes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: {
      imports: [FuiBreadcrumb, FuiBreadcrumbItem, FuiBreadcrumbButton, FuiBreadcrumbDivider],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <fui-breadcrumb size="small" aria-label="Small">
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button">Home</button></li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button" current>Small</button></li>
        </fui-breadcrumb>
        <fui-breadcrumb size="medium" aria-label="Medium">
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button">Home</button></li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button" current>Medium</button></li>
        </fui-breadcrumb>
        <fui-breadcrumb size="large" aria-label="Large">
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button">Home</button></li>
          <li fuiBreadcrumbDivider></li>
          <li fuiBreadcrumbItem><button fuiBreadcrumbButton type="button" current>Large</button></li>
        </fui-breadcrumb>
      </div>
    `,
  }),
});
