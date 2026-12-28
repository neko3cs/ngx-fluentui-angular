import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { FuiTimePicker, type FuiTimeSelectionData } from '@neko3cs/ngx-fluentui-angular/timepicker';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormField, FuiButton, FuiField, FuiTimePicker],
  selector: 'app-timepicker-demo-page',
  templateUrl: './timepicker-demo.page.html',
})
export class TimePickerDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly basic = signal<Date | null>(null);
  protected readonly freeform = signal<Date | null>(null);
  protected readonly lastChange = signal<FuiTimeSelectionData | null>(null);

  protected readonly model = signal({ time: null as Date | null });
  protected readonly f = form(this.model, (path) => {
    required(path.time, {
      message: () => this.demoLocale.t('Pick a time.', '時刻を選択してください。'),
    });
  });
}
