import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { DemoLocaleService } from '../demo-locale.service';

@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FuiButton],
  templateUrl: './code-block.html',
  styleUrl: './code-block.css',
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly label = input<string>();

  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.timer) {
        clearTimeout(this.timer);
      }
    });
  }

  protected async copy(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(this.code());
      this.copied.set(true);
      if (this.timer) {
        clearTimeout(this.timer);
      }
      this.timer = setTimeout(() => this.copied.set(false), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts.
    }
  }
}
