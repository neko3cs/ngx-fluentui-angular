import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  contentChild,
} from '@angular/core';
import { FuiButton } from './button';

/** Marks an element that replaces the chevron of {@link FuiMenuButton}. */
@Directive({ selector: '[fuiMenuButtonIcon]' })
export class FuiMenuButtonIcon {}

/**
 * Fluent 2 MenuButton following `@fluentui/react-components` v9: a button with a chevron, styled as
 * selected while `aria-expanded` is `true`. Combine it with `fuiMenuTrigger` from `/menu` (or
 * `fuiPopoverTrigger`), which sets the attribute. Supports every input of {@link FuiButton}.
 */
@Component({
  selector: 'button[fuiMenuButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./button.css', './menu-button.css'],
  templateUrl: './menu-button.html',
  host: { class: 'fui-menu-button' },
})
export class FuiMenuButton extends FuiButton {
  protected readonly customIcon = contentChild(FuiMenuButtonIcon);
}
