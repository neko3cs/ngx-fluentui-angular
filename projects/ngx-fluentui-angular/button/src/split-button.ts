import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import {
  FUI_BUTTON_GROUP,
  type FuiButtonAppearance,
  type FuiButtonShape,
  type FuiButtonSize,
} from './button';

/**
 * Fluent 2 SplitButton following `@fluentui/react-components` v9: joins a primary action button and
 * a menu button, and gives both its `appearance`, `size` and `shape`:
 *
 * `<fui-split-button><button fuiButton>Save</button><button fuiMenuButton iconOnly fuiMenuTrigger>
 * </button></fui-split-button>`
 *
 * The menu button is named by the primary button unless it has its own `aria-label`. Setting
 * `disabled` or `disabledFocusable` on `<fui-split-button>` propagates to both buttons.
 */
@Component({
  selector: 'fui-split-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './menu-button.css',
  templateUrl: './split-button.html',
  providers: [{ provide: FUI_BUTTON_GROUP, useExisting: FuiSplitButton }],
  host: { class: 'fui-split-button' },
})
export class FuiSplitButton {
  /** Visual appearance of both buttons. Defaults to `'secondary'`. */
  readonly appearance = input<FuiButtonAppearance>('secondary');

  /** Size of both buttons. Defaults to `'medium'`. */
  readonly size = input<FuiButtonSize>('medium');

  /** Corner shape of the outer corners. Defaults to `'rounded'`. */
  readonly shape = input<FuiButtonShape>('rounded');

  /** Disables both buttons and prevents user interaction. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Disables both buttons while keeping them focusable (`aria-disabled="true"`). */
  readonly disabledFocusable = input(false, { transform: booleanAttribute });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const ids = inject(FuiIdGenerator);
    afterNextRender(() => {
      const [primary, menu] = host.querySelectorAll<HTMLElement>(':scope > .fui-button');
      if (
        primary &&
        menu &&
        !menu.hasAttribute('aria-label') &&
        !menu.hasAttribute('aria-labelledby')
      ) {
        primary.id ||= ids.next('split-button');
        menu.setAttribute('aria-labelledby', primary.id);
      }
    });
  }
}
