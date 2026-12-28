import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiCalendar, addDays } from '@neko3cs/ngx-fluentui-angular/calendar';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormField, FuiButton, FuiCalendar, FuiField],
  selector: 'app-calendar-demo-page',
  templateUrl: './calendar-demo.page.html',
})
export class CalendarDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly minDate = addDays(new Date(), -7);
  protected readonly maxDate = addDays(new Date(), 30);
  protected readonly single = signal<Date | null>(null);
  protected readonly week = signal<readonly Date[]>([]);
  protected readonly workWeek = signal<readonly Date[]>([]);
  protected readonly month = signal<readonly Date[]>([]);

  protected readonly model = signal({ date: null as Date | null });
  protected readonly f = form(this.model, (path) => {
    required(path.date, {
      message: () => this.demoLocale.t('Pick a date.', '日付を選択してください。'),
    });
  });
}
