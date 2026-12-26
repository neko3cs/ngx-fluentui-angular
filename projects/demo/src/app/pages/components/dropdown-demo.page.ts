import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiDropdown,
  FuiListbox,
  FuiOption,
  FuiOptionGroup,
} from '@neko3cs/ngx-fluentui-angular/dropdown';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FluentProvider, webDarkTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FluentProvider,
    FuiButton,
    FuiDropdown,
    FuiListbox,
    FuiOption,
    FuiOptionGroup,
    FuiField,
  ],
  selector: 'app-dropdown-demo-page',
  templateUrl: './dropdown-demo.page.html',
})
export class DropdownDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly darkTheme = webDarkTheme;
  protected readonly pets = signal<string[]>(['cat']);
  protected readonly clearable = signal('cat');
  protected readonly listed = signal('dog');
  protected readonly listedMany = signal<string[]>([]);
  protected readonly fruit = signal('banana');
  protected readonly swapped = signal(false);
  protected readonly fruits = computed(() => {
    const ja = this.demoLocale.isJa();
    return this.swapped()
      ? [
          { id: 'banana', label: ja ? 'バナナ（入れ替え後）' : 'Banana (swapped)' },
          { id: 'mango', label: ja ? 'マンゴー' : 'Mango' },
        ]
      : [
          { id: 'apple', label: ja ? 'りんご' : 'Apple' },
          { id: 'banana', label: ja ? 'バナナ' : 'Banana' },
          { id: 'cherry', label: ja ? 'さくらんぼ' : 'Cherry' },
        ];
  });

  protected readonly submitted = signal(0);
  protected readonly model = signal({ pet: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.pet, {
      message: () => this.demoLocale.t('Please select a pet.', 'ペットを選択してください。'),
    });
  });

  protected showError(): boolean {
    return this.f.pet().touched() && this.f.pet().invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
