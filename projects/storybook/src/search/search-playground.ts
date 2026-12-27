import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiSearchBox,
  type FuiSearchBoxAppearance,
  FuiSearchBoxContentAfter,
  FuiSearchBoxContentBefore,
  type FuiSearchBoxSize,
} from '@neko3cs/ngx-fluentui-angular/search';

@Component({
  selector: 'sb-search-playground',
  imports: [FuiSearchBox, FuiSearchBoxContentAfter, FuiSearchBoxContentBefore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-playground.html',
})
export class SearchPlayground {
  readonly placeholder = input('Search');
  readonly appearance = input<FuiSearchBoxAppearance>('outline');
  readonly size = input<FuiSearchBoxSize>('medium');
  readonly contentBefore = input('');
  readonly contentAfter = input('');
  readonly disabled = input(false);
  readonly readonly = input(false);
  readonly invalid = input(false);
}
