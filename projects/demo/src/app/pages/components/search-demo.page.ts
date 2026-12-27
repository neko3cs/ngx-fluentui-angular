import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, minLength, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiSearchBox,
  FuiSearchBoxContentAfter,
  FuiSearchBoxContentBefore,
} from '@neko3cs/ngx-fluentui-angular/search';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FuiButton,
    FuiField,
    FuiSearchBox,
    FuiSearchBoxContentBefore,
    FuiSearchBoxContentAfter,
  ],
  selector: 'app-search-demo-page',
  templateUrl: './search-demo.page.html',
})
export class SearchDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly submitted = signal(0);
  protected readonly model = signal({ query: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.query, {
      message: () => this.demoLocale.t('Keyword is required.', '検索キーワードは必須です。'),
    });
    minLength(path.query, 2, {
      message: () =>
        this.demoLocale.t('Enter at least 2 characters.', '2 文字以上で入力してください。'),
    });
  });

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
