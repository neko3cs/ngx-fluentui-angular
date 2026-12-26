import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-docs-shell',
  styleUrl: './docs-shell.css',
  templateUrl: './docs-shell.html',
})
export class DocsShell {
  protected readonly demoLocale = inject(DemoLocaleService);

  protected readonly items = [
    { path: 'quick-start', label: 'Quick Start', labelJa: 'クイックスタート' },
    { path: 'theming', label: 'Theming', labelJa: 'テーマ設定' },
    { path: 'signal-forms', label: 'Signal Forms', labelJa: 'Signal Forms' },
    { path: 'accessibility', label: 'Accessibility', labelJa: 'アクセシビリティ' },
  ];
}
