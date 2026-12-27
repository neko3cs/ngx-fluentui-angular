import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import type {
  FuiButtonAppearance,
  FuiButtonIconPosition,
  FuiButtonShape,
  FuiButtonSize,
} from '@neko3cs/ngx-fluentui-angular/button';
import { FuiActionElement } from '@neko3cs/ngx-fluentui-angular/core';
import { FUI_TOOLBAR_CONTEXT } from './toolbar-context';

/**
 * Fluent 2 ToolbarRadioButton following `@fluentui/react-toolbar` v9.
 *
 * Exclusive radio toggle (`role="radio"`, `aria-checked`) synced with `FuiToolbar.checkedValues[name]`.
 */
@Component({
  selector: 'button[fuiToolbarRadioButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['../../button/src/button.css', './toolbar.css'],
  templateUrl: './toolbar-button.html',
  host: {
    class: 'fui-button fui-toggle-button fui-toolbar-item fui-toolbar-radio-button',
    type: 'button',
    role: 'radio',
    '[class.fui-button--primary]': "appearance() === 'primary'",
    '[class.fui-button--outline]': "appearance() === 'outline'",
    '[class.fui-button--subtle]': "appearance() === 'subtle'",
    '[class.fui-button--transparent]': "appearance() === 'transparent'",
    '[class.fui-button--small]': "resolvedSize() === 'small'",
    '[class.fui-button--large]': "resolvedSize() === 'large'",
    '[class.fui-button--circular]': "shape() === 'circular'",
    '[class.fui-button--square]': "shape() === 'square'",
    '[class.fui-button--icon-after]': "iconPosition() === 'after'",
    '[class.fui-button--icon-only]': 'iconOnly()',
    '[class.fui-button--disabled]': 'isDisabled()',
    '[class.fui-toggle-button--checked]': 'checked()',
    '[attr.aria-checked]': "checked() ? 'true' : 'false'",
    '(click)': 'onClick($event)',
  },
})
export class FuiToolbarRadioButton extends FuiActionElement {
  private readonly toolbar = inject(FUI_TOOLBAR_CONTEXT);

  /** Key in `FuiToolbar.checkedValues`. */
  readonly name = input.required<string>();

  /** Exclusive value selected inside `checkedValues[name]`. */
  readonly value = input.required<string>();

  /** Visual emphasis variant. Defaults to `'subtle'`. */
  readonly appearance = input<FuiButtonAppearance>('subtle');

  /** Size override; inherits from parent `FuiToolbar` when omitted. */
  readonly size = input<FuiButtonSize | undefined>(undefined);

  /** Corner shape. Defaults to `'rounded'`. */
  readonly shape = input<FuiButtonShape>('rounded');

  /** Placement of projected `[fuiButtonIcon]`. Defaults to `'before'`. */
  readonly iconPosition = input<FuiButtonIconPosition>('before');

  /** Applies compact square sizing for icon-only buttons. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  /** @internal */
  protected readonly resolvedSize = computed<FuiButtonSize>(
    () => this.size() ?? this.toolbar.size(),
  );

  /** Whether this radio button is currently selected. */
  readonly checked = computed(() => this.toolbar.isChecked(this.name(), this.value()));

  constructor() {
    super();
    this.toolbar.registerItem(this.hostElement);
    inject(DestroyRef).onDestroy(() => this.toolbar.unregisterItem(this.hostElement));
  }

  protected override groupTabIndex(): '0' | '-1' | null {
    return this.toolbar.getItemTabIndex(this.hostElement);
  }

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (this.isDisabled() || event.defaultPrevented) {
      return;
    }
    this.toolbar.handleRadioButton(this.name(), this.value(), event);
  }
}
