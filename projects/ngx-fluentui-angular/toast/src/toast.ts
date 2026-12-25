import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { FUI_INTENT_ICON_PATHS } from '@neko3cs/ngx-fluentui-angular/core';
import { type FuiToastIntent, FuiToastRef } from './toast.service';

/** Color variant for {@link FuiToast}, matching `@fluentui/react-components` v9. */
export type FuiToastAppearance = 'default' | 'inverted';

// React v9 uses a diamond for errors in toasts, but a circle in message bars.
const ICON_PATHS: Record<FuiToastIntent, string> = {
  ...FUI_INTENT_ICON_PATHS,
  error:
    'M8.94 2.56a1.5 1.5 0 0 1 2.12 0l6.38 6.38a1.5 1.5 0 0 1 0 2.12l-6.38 6.38a1.5 1.5 0 0 1-2.12 0l-6.38-6.38a1.5 1.5 0 0 1 0-2.12l6.38-6.38ZM7.5 6.6l-.9.9 2.5 2.5-2.5 2.5.9.9 2.5-2.5 2.5 2.5.9-.9-2.5-2.5 2.5-2.5-.9-.9-2.5 2.5-2.5-2.5Z',
};

/** Marks an element that replaces the intent icon of {@link FuiToastTitle}. */
@Directive({ selector: '[fuiToastTitleMedia]' })
export class FuiToastTitleMedia {}

/** Marks the action (e.g. a link) at the end of {@link FuiToastTitle}. */
@Directive({ selector: '[fuiToastTitleAction]' })
export class FuiToastTitleAction {}

/** Marks the subtitle of {@link FuiToastBody}. */
@Directive({ selector: '[fuiToastBodySubtitle]' })
export class FuiToastBodySubtitle {}

/** Dismisses the enclosing toast when clicked. Apply it to a button or link in the toast. */
@Directive({ selector: '[fuiToastTrigger]', host: { '(click)': 'toast?.dismiss()' } })
export class FuiToastTrigger {
  protected readonly toast = inject(FuiToastRef, { optional: true });
}

/** Fluent 2 Toast surface following `@fluentui/react-components` v9. */
@Component({
  selector: 'fui-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './toast.css',
  templateUrl: './toast.html',
  host: {
    class: 'fui-toast',
    '[class.fui-toast--inverted]': "appearance() === 'inverted'",
  },
})
export class FuiToast {
  /** Color. Defaults to `'default'`. */
  readonly appearance = input<FuiToastAppearance>('default');
}

/** Title of {@link FuiToast} with the icon of the intent. Names the toast. */
@Component({
  selector: 'fui-toast-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toast-title.html',
  host: { class: 'fui-toast-title' },
})
export class FuiToastTitle {
  protected readonly toast = inject(FuiToastRef, { optional: true });
  protected readonly customMedia = contentChild(FuiToastTitleMedia);
  protected readonly intent = computed(() => this.toast?.intent());
  protected readonly iconPath = computed(() => {
    const intent = this.intent();
    return intent ? ICON_PATHS[intent] : null;
  });
}

/** Text of {@link FuiToast}. Describes the toast. */
@Component({
  selector: 'fui-toast-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toast-body.html',
  host: { class: 'fui-toast-body', '[attr.id]': 'toast?.bodyId ?? null' },
})
export class FuiToastBody {
  protected readonly toast = inject(FuiToastRef, { optional: true });
}

/** Actions of {@link FuiToast}. */
@Component({
  selector: 'fui-toast-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './toast.html',
  host: { class: 'fui-toast-footer' },
})
export class FuiToastFooter {}
