import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiField,
  FuiFieldControl,
  FuiFieldHint,
  FuiFieldLabel,
  type FuiFieldValidationState,
} from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton, FuiField, FuiFieldControl, FuiFieldLabel, FuiFieldHint],
  selector: 'app-field-demo-page',
  templateUrl: './field-demo.page.html',
})
export class FieldDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly state = signal<FuiFieldValidationState>('error');
  protected readonly message = computed<string | undefined>(() => {
    const ja = this.demoLocale.isJa();
    switch (this.state()) {
      case 'error':
        return ja
          ? '有効なメールアドレスを入力してください。'
          : 'Please enter a valid email address.';
      case 'warning':
        return ja ? '外部ドメインが検出されました。' : 'External domain detected.';
      case 'success':
        return ja ? 'メールアドレスを確認しました。' : 'Email verified.';
      case 'none':
        return undefined;
    }
  });
}
