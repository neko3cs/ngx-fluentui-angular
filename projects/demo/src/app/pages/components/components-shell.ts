import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FuiInput } from '@neko3cs/ngx-fluentui-angular/input';
import { filter, map, startWith } from 'rxjs';
import { DemoLocaleService } from '../../demo-locale.service';
import { CodeBlock } from '../../shared/code-block';
import { COMPONENT_CATEGORIES, COMPONENT_DOCS_BY_PATH } from './component-docs.data';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, FuiInput, RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-components-shell',
  styleUrl: './components-shell.css',
  templateUrl: './components-shell.html',
})
export class ComponentsShell {
  private readonly router = inject(Router);
  protected readonly demoLocale = inject(DemoLocaleService);

  protected readonly query = signal('');

  protected readonly filteredCategories = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      return COMPONENT_CATEGORIES;
    }
    return COMPONENT_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.path.toLowerCase().includes(q) ||
          category.title.toLowerCase().includes(q) ||
          category.titleJa.toLowerCase().includes(q),
      ),
    })).filter((category) => category.items.length > 0);
  });

  private readonly activePath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
      map((url) => {
        const clean = url.split(/[?#]/)[0];
        const segments = clean.split('/').filter(Boolean);
        return segments[0] === 'components' ? (segments[1] ?? 'theme') : 'theme';
      }),
    ),
    { initialValue: 'theme' },
  );

  protected readonly activeDoc = computed(() => COMPONENT_DOCS_BY_PATH[this.activePath()]);
}
