import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import {
  FuiCard,
  type FuiCardAppearance,
  FuiCardFloatingAction,
  type FuiCardFocusMode,
  FuiCardFooter,
  FuiCardHeader,
  type FuiCardOrientation,
  FuiCardPreview,
  type FuiCardSize,
} from '@neko3cs/ngx-fluentui-angular/card';
import { FuiCheckbox } from '@neko3cs/ngx-fluentui-angular/checkbox';

@Component({
  selector: 'sb-card-playground',
  imports: [
    FuiButton,
    FuiCard,
    FuiCardFloatingAction,
    FuiCardFooter,
    FuiCardHeader,
    FuiCardPreview,
    FuiCheckbox,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card-playground.html',
})
export class CardPlayground {
  readonly appearance = input<FuiCardAppearance>('filled');
  readonly size = input<FuiCardSize>('medium');
  readonly orientation = input<FuiCardOrientation>('vertical');
  readonly focusMode = input<FuiCardFocusMode>('off');
  readonly selectable = input(false);
  readonly floatingAction = input(false);
  readonly preview = input(false);
  readonly disabled = input(false);

  protected readonly selected = signal(false);
}
