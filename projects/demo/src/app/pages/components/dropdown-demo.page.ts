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
  protected readonly fruits = computed(() =>
    this.swapped()
      ? [
          { id: 'banana', label: 'Banana (swapped)' },
          { id: 'mango', label: 'Mango' },
        ]
      : [
          { id: 'apple', label: 'Apple' },
          { id: 'banana', label: 'Banana' },
          { id: 'cherry', label: 'Cherry' },
        ],
  );

  protected readonly submitted = signal(0);
  protected readonly model = signal({ pet: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.pet, { message: 'Please select a pet.' });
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
