import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiSearchBox } from '@neko3cs/ngx-fluentui-angular/search';
import { SEARCH_APPEARANCES, SEARCH_SIZES, SEARCH_STATES } from './search-options';

@Component({
  selector: 'sb-search-matrix',
  imports: [FuiSearchBox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-matrix.html',
})
export class SearchMatrix {
  protected readonly appearances = SEARCH_APPEARANCES;
  protected readonly sizes = SEARCH_SIZES;
  protected readonly states = SEARCH_STATES;
}
