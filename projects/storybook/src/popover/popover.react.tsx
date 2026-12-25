import {
  Button,
  Popover,
  type PopoverProps,
  PopoverSurface,
  PopoverTrigger,
  resolvePositioningShorthand,
} from '@fluentui/react-components';
import { POPOVER_APPEARANCES, POPOVER_SIZES, type PopoverPosition } from './popover-options';

export type ReactPopoverPlaygroundProps = Pick<
  PopoverProps,
  'size' | 'withArrow' | 'trapFocus' | 'openOnHover' | 'inline'
> & {
  appearance: (typeof POPOVER_APPEARANCES)[number];
  positioning: PopoverPosition;
  coverTarget: boolean;
};

export function ReactPopoverPlayground({
  appearance,
  positioning,
  coverTarget,
  ...props
}: ReactPopoverPlaygroundProps) {
  return (
    <div className="sb-popover">
      <Popover
        {...props}
        appearance={appearance === 'normal' ? undefined : appearance}
        positioning={{ ...resolvePositioningShorthand(positioning), coverTarget }}
      >
        <PopoverTrigger disableButtonEnhancement>
          <Button>Open popover</Button>
        </PopoverTrigger>
        <PopoverSurface aria-label="Popover">
          <Button>One</Button> <Button>Two</Button>
        </PopoverSurface>
      </Popover>
      <Button>Next</Button>
    </div>
  );
}

export function ReactPopoverMatrix() {
  return (
    <div className="sb-popover-matrix">
      {POPOVER_APPEARANCES.map((appearance) =>
        POPOVER_SIZES.map((size) => (
          <Popover
            key={`${appearance} ${size}`}
            open
            withArrow
            unstable_disableAutoFocus
            size={size}
            appearance={appearance === 'normal' ? undefined : appearance}
          >
            <PopoverTrigger disableButtonEnhancement>
              <Button>Trigger</Button>
            </PopoverTrigger>
            <PopoverSurface aria-label={`${appearance} ${size}`}>
              {appearance} / {size}
            </PopoverSurface>
          </Popover>
        )),
      )}
    </div>
  );
}
