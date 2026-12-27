import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiTagPicker,
  FuiTagPickerButton,
  FuiTagPickerControl,
  FuiTagPickerGroup,
  FuiTagPickerInput,
  FuiTagPickerList,
  FuiTagPickerOption,
  FuiTagPickerOptionGroup,
} from '@neko3cs/ngx-fluentui-angular/tag-picker';
import { FuiTag } from '@neko3cs/ngx-fluentui-angular/tags';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FuiButton,
    FuiField,
    FuiTag,
    FuiTagPicker,
    FuiTagPickerButton,
    FuiTagPickerControl,
    FuiTagPickerGroup,
    FuiTagPickerInput,
    FuiTagPickerList,
    FuiTagPickerOption,
    FuiTagPickerOptionGroup,
  ],
  selector: 'app-tag-picker-demo-page',
  templateUrl: './tag-picker-demo.page.html',
})
export class TagPickerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  private readonly allOptions = [
    'Angular',
    'TypeScript',
    'Fluent 2',
    'Signals',
    'Vitest',
    'SSR',
    'CDK',
  ];

  protected readonly query = signal('');
  protected readonly model = signal<{ skills: readonly string[] }>({
    skills: ['Angular', 'Fluent 2'],
  });
  protected readonly f = form(this.model);

  protected readonly filteredOptions = computed(() => {
    const q = this.query().trim().toLowerCase();
    const chosen = this.model().skills;
    return this.allOptions.filter((opt) => !chosen.includes(opt) && opt.toLowerCase().includes(q));
  });

  protected readonly buttonSelected = signal<readonly string[]>(['Design']);
  protected readonly buttonOptions = ['Design', 'Frontend', 'Backend', 'Accessibility'];
  protected readonly remainingButtonOptions = computed(() =>
    this.buttonOptions.filter((opt) => !this.buttonSelected().includes(opt)),
  );

  protected clearSkills(): void {
    this.model.set({ skills: [] });
  }
}
