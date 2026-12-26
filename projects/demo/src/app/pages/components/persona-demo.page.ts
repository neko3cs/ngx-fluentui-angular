import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FuiPersona } from '@neko3cs/ngx-fluentui-angular/persona';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiPersona],
  selector: 'app-persona-demo-page',
  templateUrl: './persona-demo.page.html',
})
export class PersonaDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
}
