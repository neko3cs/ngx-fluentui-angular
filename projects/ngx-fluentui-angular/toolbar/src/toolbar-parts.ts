import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  inject,
} from '@angular/core';
import { FuiDivider } from '@neko3cs/ngx-fluentui-angular/divider';
import { FUI_TOOLBAR_CONTEXT } from './toolbar-context';

/** Groups related items inside a {@link FuiToolbar}. */
@Component({
  selector: 'fui-toolbar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toolbar-content.html',
  host: {
    class: 'fui-toolbar-group',
    role: 'presentation',
    '[class.fui-toolbar-group--vertical]': 'isToolbarVertical()',
  },
})
export class FuiToolbarGroup {
  private readonly toolbar = inject(FUI_TOOLBAR_CONTEXT, { optional: true });

  /** @internal */
  protected readonly isToolbarVertical = computed(() => this.toolbar?.vertical() ?? false);
}

/** Semantic `radiogroup` container for {@link FuiToolbarRadioButton} elements. */
@Component({
  selector: 'fui-toolbar-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toolbar-content.html',
  host: {
    class: 'fui-toolbar-radio-group',
    role: 'radiogroup',
    '[class.fui-toolbar-radio-group--vertical]': 'isToolbarVertical()',
  },
})
export class FuiToolbarRadioGroup {
  private readonly toolbar = inject(FUI_TOOLBAR_CONTEXT, { optional: true });

  /** @internal */
  protected readonly isToolbarVertical = computed(() => this.toolbar?.vertical() ?? false);
}

/** Visual separator inside a {@link FuiToolbar}, oriented perpendicular to the toolbar axis. */
@Component({
  selector: 'fui-toolbar-divider',
  imports: [FuiDivider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toolbar-divider.html',
  host: {
    class: 'fui-toolbar-divider',
    '[class.fui-toolbar-divider--horizontal]': 'isToolbarVertical()',
  },
})
export class FuiToolbarDivider {
  private readonly toolbar = inject(FUI_TOOLBAR_CONTEXT, { optional: true });

  /** @internal */
  protected readonly isToolbarVertical = computed(() => this.toolbar?.vertical() ?? false);
}
