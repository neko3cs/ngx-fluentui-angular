import {
  FuiField,
  type FuiFieldOrientation,
  type FuiFieldSize,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import preview from '../../.storybook/preview';

interface FieldArgs {
  label: string;
  hint: string;
  validationState: FuiFieldValidationState;
  validationMessage: string;
  size: FuiFieldSize;
  orientation: FuiFieldOrientation;
  required: boolean;
}

const meta = preview.type<{ args: FieldArgs }>().meta({
  title: 'Components/Field',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Entry point: `@neko3cs/ngx-fluentui-angular/field` (`FuiField`). Associates labels, hints, and validation messages with form controls via `FUI_FIELD_CONTEXT`.',
      },
    },
  },
  args: {
    label: 'Email',
    hint: 'Use your work email address.',
    validationState: 'none',
    validationMessage: '',
    size: 'medium',
    orientation: 'vertical',
    required: true,
  },
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    validationState: {
      control: 'inline-radio',
      options: ['none', 'error', 'warning', 'success'],
    },
    validationMessage: { control: 'text' },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    required: { control: 'boolean' },
  },
  render: (args) => ({
    moduleMetadata: { imports: [FuiField, FuiInput] },
    props: args,
    template: `
      <div style="max-width: 360px;">
        <fui-field
          [label]="label"
          [hint]="hint"
          [validationState]="validationState"
          [validationMessage]="validationMessage || undefined"
          [size]="size"
          [orientation]="orientation"
          [required]="required"
        >
          <fui-input type="email" placeholder="name@example.com" />
        </fui-field>
      </div>
    `,
  }),
});

export const Default = meta.story();

export const ValidationStates = meta.story({
  parameters: { controls: { disable: true } },
  render: () => ({
    moduleMetadata: { imports: [FuiField, FuiInput] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 16px; max-width: 360px;">
        <fui-field label="Error" required validationState="error" validationMessage="This field is required.">
          <fui-input placeholder="Enter value" />
        </fui-field>
        <fui-field label="Warning" validationState="warning" validationMessage="Consider adding a symbol for stronger security.">
          <fui-input type="password" value="password123" />
        </fui-field>
        <fui-field label="Success" validationState="success" validationMessage="Display name is available.">
          <fui-input value="fluent-dev" />
        </fui-field>
        <fui-field label="Horizontal" orientation="horizontal" hint="Aligned side-by-side.">
          <fui-input placeholder="Horizontal input" />
        </fui-field>
      </div>
    `,
  }),
});
