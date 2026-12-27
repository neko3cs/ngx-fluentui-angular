import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import type { FuiTeachingPopoverMediaLength } from './teaching-popover-context';

/**
 * Fluent 2 TeachingPopoverBody following `@fluentui/react-teaching-popover` v9.
 *
 * Holds optional visual media (`[fuiTeachingPopoverMedia]`) sized by `mediaLength`
 * (`'short' | 'medium' | 'tall'`) and descriptive body copy.
 */
@Component({
  selector: 'fui-teaching-popover-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './teaching-popover-body.html',
  host: {
    class: 'fui-teaching-popover-body',
  },
})
export class FuiTeachingPopoverBody {
  /** Aspect ratio preset for the optional media slot. Defaults to `'medium'`. */
  readonly mediaLength = input<FuiTeachingPopoverMediaLength>('medium');
}
