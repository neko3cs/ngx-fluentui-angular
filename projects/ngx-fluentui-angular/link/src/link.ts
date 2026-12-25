import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';
import { FuiActionElement } from '@neko3cs/ngx-fluentui-angular/core';

/** Color variant for {@link FuiLink}, matching `@fluentui/react-components` v9. */
export type FuiLinkAppearance = 'default' | 'subtle';

/**
 * Fluent 2 Link following `@fluentui/react-components` v9, applied to a native `<a>` (navigation,
 * including `routerLink`) or `<button>` (in-page action).
 *
 * As with `FuiButton`, prefer `[href]`, `[tabindex]`, `[role]` and `[aria-disabled]` over
 * `[attr.*]` bindings, and set `type="button"` on `<button fuiLink>` inside forms.
 */
@Component({
  selector: 'a[fuiLink], button[fuiLink]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './link.css',
  templateUrl: './link.html',
  host: {
    class: 'fui-link',
    '[class.fui-link--subtle]': "appearance() === 'subtle'",
    '[class.fui-link--inline]': 'inline()',
    '[class.fui-link--disabled]': 'isDisabled()',
  },
})
export class FuiLink extends FuiActionElement {
  /** Color. Defaults to `'default'`. */
  readonly appearance = input<FuiLinkAppearance>('default');

  /** Underlines the link so it stands out from the surrounding text. */
  readonly inline = input(false, { transform: booleanAttribute });
}
