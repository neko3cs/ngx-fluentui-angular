import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FUI_VERSION } from '@neko3cs/ngx-fluentui-angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('@neko3cs/ngx-fluentui-angular');
  protected readonly version = FUI_VERSION;
}
