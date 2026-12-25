import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiField,
  FuiFieldControl,
  FuiFieldHint,
  FuiFieldLabel,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiField, FuiFieldControl, FuiFieldLabel, FuiFieldHint],
  selector: 'app-field-demo-page',
  templateUrl: './field-demo.page.html',
})
export class FieldDemoPage {
  protected readonly state = signal<FuiFieldValidationState>('error');
  protected readonly message = computed<string | undefined>(() => {
    switch (this.state()) {
      case 'error':
        return 'Please enter a valid email address.';
      case 'warning':
        return 'External domain detected.';
      case 'success':
        return 'Email verified.';
      case 'none':
        return undefined;
    }
  });
}
