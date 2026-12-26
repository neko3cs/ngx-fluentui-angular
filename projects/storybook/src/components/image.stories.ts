import {
  FuiImage,
  type FuiImageFit,
  type FuiImageShape,
} from '@neko3cs/ngx-fluentui-angular/image';
import preview from '../../.storybook/preview';

interface ImageArgs {
  shape: FuiImageShape;
  fit: FuiImageFit;
  bordered: boolean;
  shadow: boolean;
}

const meta = preview.type<{ args: ImageArgs }>().meta({
  title: 'Components/Image',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Entry point: `@neko3cs/ngx-fluentui-angular/image` (`img[fuiImage]`).',
      },
    },
  },
  args: {
    shape: 'rounded',
    fit: 'contain',
    bordered: true,
    shadow: false,
  },
  argTypes: {
    shape: { control: 'inline-radio', options: ['square', 'rounded', 'circular'] },
    fit: { control: 'select', options: ['none', 'center', 'contain', 'cover', 'default'] },
    bordered: { control: 'boolean' },
    shadow: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiImage] },
    props: args,
    template: `
      <div style="width: 120px; height: 120px;">
        <img
          fuiImage
          src="./favicon.svg"
          alt="ngx-fluentui-angular logo"
          [shape]="shape"
          [fit]="fit"
          [bordered]="bordered"
          [shadow]="shadow"
        />
      </div>
    `,
  }),
});

export const Default = meta.story();

export const Shapes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiImage] },
    template: `
      <div style="display: flex; gap: 16px; align-items: center;">
        <img fuiImage bordered shape="square" src="./favicon.svg" alt="Square" width="80" height="80" />
        <img fuiImage bordered shape="rounded" src="./favicon.svg" alt="Rounded" width="80" height="80" />
        <img fuiImage bordered shape="circular" src="./favicon.svg" alt="Circular" width="80" height="80" />
        <img fuiImage shadow shape="rounded" src="./favicon.svg" alt="Shadow" width="80" height="80" />
      </div>
    `,
  }),
});
