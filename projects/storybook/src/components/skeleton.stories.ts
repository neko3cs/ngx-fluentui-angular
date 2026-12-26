import {
  FuiSkeleton,
  type FuiSkeletonAnimation,
  type FuiSkeletonAppearance,
  FuiSkeletonItem,
} from '@neko3cs/ngx-fluentui-angular/skeleton';
import preview from '../../.storybook/preview';

interface SkeletonArgs {
  animation: FuiSkeletonAnimation;
  appearance: FuiSkeletonAppearance;
}

const meta = preview.type<{ args: SkeletonArgs }>().meta({
  title: 'Components/Skeleton',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/skeleton` (`FuiSkeleton`, `FuiSkeletonItem`). Displays placeholder shapes while content is loading.',
      },
    },
  },
  args: {
    animation: 'wave',
    appearance: 'opaque',
  },
  argTypes: {
    animation: { control: 'inline-radio', options: ['wave', 'pulse'] },
    appearance: { control: 'inline-radio', options: ['opaque', 'translucent'] },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiSkeleton, FuiSkeletonItem] },
    props: args,
    template: `
      <fui-skeleton [animation]="animation" [appearance]="appearance" style="max-width: 320px; display: block;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
          <fui-skeleton-item shape="circle" [size]="40" />
          <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
            <fui-skeleton-item [size]="16" />
            <fui-skeleton-item [size]="12" />
          </div>
        </div>
        <fui-skeleton-item [size]="24" />
      </fui-skeleton>
    `,
  }),
});

export const Default = meta.story();

export const Pulse = meta.story({
  args: { animation: 'pulse' },
});
