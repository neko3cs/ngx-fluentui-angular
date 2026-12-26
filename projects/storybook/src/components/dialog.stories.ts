import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDialog,
  FuiDialogActions,
  FuiDialogBody,
  FuiDialogContent,
  FuiDialogSurface,
  FuiDialogTitle,
  FuiDialogTrigger,
  type FuiModalType,
} from '@neko3cs/ngx-fluentui-angular/dialog';
import preview from '../../.storybook/preview';

interface DialogArgs {
  modalType: FuiModalType;
}

const meta = preview.type<{ args: DialogArgs }>().meta({
  title: 'Components/Dialog',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/dialog` (`FuiDialog`, `FuiDialogTrigger`, `FuiDialogSurface`, `FuiDialogBody`, `FuiDialogTitle`, `FuiDialogContent`, `FuiDialogActions`).',
      },
    },
  },
  args: {
    modalType: 'modal',
  },
  argTypes: {
    modalType: { control: 'inline-radio', options: ['modal', 'non-modal', 'alert'] },
  },
  render: (args) => ({
    moduleMetadata: {
      imports: [
        FuiButton,
        FuiDialog,
        FuiDialogTrigger,
        FuiDialogSurface,
        FuiDialogBody,
        FuiDialogTitle,
        FuiDialogContent,
        FuiDialogActions,
      ],
    },
    props: args,
    template: `
      <fui-dialog [modalType]="modalType">
        <button fuiButton type="button" appearance="primary" fuiDialogTrigger>Open dialog</button>
        <ng-template fuiDialogSurface>
          <fui-dialog-body>
            <fui-dialog-title>Confirm action</fui-dialog-title>
            <fui-dialog-content>
              Dialogs interrupt the user with important information or ask for a decision. Press Escape or click Close to dismiss.
            </fui-dialog-content>
            <fui-dialog-actions>
              <button fuiButton type="button" appearance="secondary" fuiDialogTrigger>Close</button>
              <button fuiButton type="button" appearance="primary" fuiDialogTrigger>Confirm</button>
            </fui-dialog-actions>
          </fui-dialog-body>
        </ng-template>
      </fui-dialog>
    `,
  }),
});

export const Default = meta.story();
