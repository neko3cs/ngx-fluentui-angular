import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-docs-shell',
  styleUrl: './docs-shell.css',
  templateUrl: './docs-shell.html',
})
export class DocsShell {
  protected readonly items = [
    { path: 'quick-start', label: 'Quick Start' },
    { path: 'theming', label: 'Theming' },
    { path: 'signal-forms', label: 'Signal Forms' },
    { path: 'accessibility', label: 'Accessibility' },
  ];
}
