import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiPersona } from '@neko3cs/ngx-fluentui-angular/persona';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiPersona],
  selector: 'app-persona-demo-page',
  templateUrl: './persona-demo.page.html',
})
export class PersonaDemoPage {}
