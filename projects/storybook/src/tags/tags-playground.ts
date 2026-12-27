import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiInteractionTag,
  FuiInteractionTagPrimary,
  FuiInteractionTagSecondary,
  FuiTag,
  type FuiTagAppearance,
  FuiTagGroup,
  type FuiTagShape,
  type FuiTagSize,
} from '@neko3cs/ngx-fluentui-angular/tags';

@Component({
  selector: 'sb-tags-playground',
  imports: [
    FuiTag,
    FuiTagGroup,
    FuiInteractionTag,
    FuiInteractionTagPrimary,
    FuiInteractionTagSecondary,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tags-playground.html',
})
export class TagsPlayground {
  readonly label = input('Primary text');
  readonly appearance = input<FuiTagAppearance>('filled');
  readonly size = input<FuiTagSize>('medium');
  readonly shape = input<FuiTagShape>('rounded');
  readonly dismissible = input(true);
  readonly selected = input(false);
  readonly disabled = input(false);
}
