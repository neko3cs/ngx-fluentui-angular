import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiInteractionTag,
  FuiInteractionTagPrimary,
  FuiInteractionTagSecondary,
  FuiTag,
  FuiTagGroup,
  FuiTagIcon,
  FuiTagSecondaryText,
} from '@neko3cs/ngx-fluentui-angular/tags';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FuiButton,
    FuiTag,
    FuiTagGroup,
    FuiTagIcon,
    FuiTagSecondaryText,
    FuiInteractionTag,
    FuiInteractionTagPrimary,
    FuiInteractionTagSecondary,
  ],
  selector: 'app-tags-demo-page',
  templateUrl: './tags-demo.page.html',
})
export class TagsDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  private readonly initialDismissible = ['Angular', 'Fluent 2', 'TypeScript', 'Signals'];
  protected readonly dismissibleTags = signal<readonly string[]>([...this.initialDismissible]);
  protected readonly filterTags = signal<readonly string[]>(['Design', 'A11y', 'SSR', 'Zoneless']);
  protected readonly selectedFilters = signal<readonly string[]>(['A11y', 'SSR']);

  protected dismissTag(value: string): void {
    this.dismissibleTags.update((list) => list.filter((item) => item !== value));
  }

  protected resetDismissible(): void {
    this.dismissibleTags.set([...this.initialDismissible]);
  }

  protected dismissFilter(value: string): void {
    this.filterTags.update((list) => list.filter((item) => item !== value));
    this.selectedFilters.update((list) => list.filter((item) => item !== value));
  }
}
