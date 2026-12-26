import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe, FormField, FuiButton, FuiCheckbox, FuiField],
  selector: 'app-checkbox-demo-page',
  templateUrl: './checkbox-demo.page.html',
})
export class CheckboxDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly demoChecked = signal(true);
  protected readonly items = signal([
    { id: 'a', label: 'Option A', labelJa: '項目 A', checked: true },
    { id: 'b', label: 'Option B', labelJa: '項目 B', checked: false },
    { id: 'c', label: 'Option C', labelJa: '項目 C', checked: false },
  ]);
  protected readonly allChecked = computed(() => this.items().every((i) => i.checked));
  protected readonly someChecked = computed(() => this.items().some((i) => i.checked));

  protected setAll(checked: boolean): void {
    this.items.update((list) => list.map((i) => ({ ...i, checked })));
  }

  protected toggle(id: string, checked: boolean): void {
    this.items.update((list) => list.map((i) => (i.id === id ? { ...i, checked } : i)));
  }

  protected readonly submitted = signal(0);
  protected readonly model = signal({ accepted: false });
  protected readonly f = form(this.model, (path) => {
    required(path.accepted, {
      message: () =>
        this.demoLocale.t('You must accept the terms.', '利用規約への同意が必要です。'),
    });
  });

  protected showError(): boolean {
    return this.f.accepted().touched() && this.f.accepted().invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
