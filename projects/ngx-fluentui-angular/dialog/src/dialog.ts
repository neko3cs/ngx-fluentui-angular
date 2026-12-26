import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { FUI_MODAL_SURFACE_OWNER, FuiModalBase } from './modal-base';

/** Alignment of {@link FuiDialogActions}, matching `@fluentui/react-components` v9. */
export type FuiDialogActionsPosition = 'start' | 'end';

/**
 * Content of {@link FuiDialog}, rendered while it is open, or always with
 * `[unmountOnClose]="false"`. Named by `<fui-dialog-title>`, or by `aria-label` /
 * `aria-labelledby`: `<ng-template fuiDialogSurface>...</ng-template>`.
 */
@Directive({
  selector: 'ng-template[fuiDialogSurface]',
  providers: [
    {
      provide: FUI_MODAL_SURFACE_OWNER,
      useFactory: () => inject(FuiModalBase, { optional: true }),
    },
  ],
})
export class FuiDialogSurface {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  /** Accessible name, when there is no `<fui-dialog-title>`. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** ID of the element that names the dialog. Defaults to the title. */
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: 'aria-labelledby' });

  /** ID of the element that describes the dialog. */
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: 'aria-describedby' });
}

/**
 * Fluent 2 Dialog following `@fluentui/react-components` v9. Contains an optional
 * `[fuiDialogTrigger]` button and an `<ng-template fuiDialogSurface>`.
 *
 * The first focusable element of the surface is focused when it opens, and the previously focused
 * element when it closes. Escape closes every `modalType`. Modal dialogs keep the focus and block
 * scrolling of the page.
 */
@Component({
  selector: 'fui-dialog',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./modal.css', './dialog.css'],
  templateUrl: './dialog.html',
  providers: [{ provide: FuiModalBase, useExisting: FuiDialog }],
})
export class FuiDialog extends FuiModalBase {
  protected readonly content = contentChild(FuiDialogSurface);
  protected readonly labelledBy = computed(() => {
    const content = this.content();
    return content?.ariaLabel() ? null : (content?.ariaLabelledBy() ?? this.titleId);
  });
}

/** Grid layout of the title, content and actions of {@link FuiDialog}. */
@Component({
  selector: 'fui-dialog-body',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dialog-content.html',
  host: { class: 'fui-dialog-body' },
})
export class FuiDialogBody {}

/** Marks the action next to {@link FuiDialogTitle}, usually a close button. */
@Directive({ selector: '[fuiDialogTitleAction]' })
export class FuiDialogTitleAction {}

/** Title of {@link FuiDialog}. Non-modal dialogs get a close button unless there is an action. */
@Component({
  selector: 'fui-dialog-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dialog-title.html',
  host: { class: 'fui-dialog-title' },
})
export class FuiDialogTitle {
  protected readonly dialog = inject(FuiModalBase);
  protected readonly customAction = contentChild(FuiDialogTitleAction);

  /** Accessible label of the default close button. Defaults to `'close'`. */
  readonly closeLabel = input<string>('close');
}

/** Scrollable content of {@link FuiDialog}. */
@Component({
  selector: 'fui-dialog-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dialog-content.html',
  host: { class: 'fui-dialog-content' },
})
export class FuiDialogContent {}

/** Buttons at the bottom of {@link FuiDialog}. */
@Component({
  selector: 'fui-dialog-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './dialog-content.html',
  host: {
    class: 'fui-dialog-actions',
    '[class.fui-dialog-actions--start]': "position() === 'start'",
    '[class.fui-dialog-actions--fluid]': 'fluid()',
  },
})
export class FuiDialogActions {
  /** Alignment. A dialog can have one set of actions on each side. Defaults to `'end'`. */
  readonly position = input<FuiDialogActionsPosition>('end');

  /** Fills the width of the dialog. */
  readonly fluid = input(false, { transform: booleanAttribute });
}
