import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  FuiRating,
  type FuiRatingColor,
  FuiRatingDisplay,
  type FuiRatingSize,
  type FuiRatingStep,
} from '@neko3cs/ngx-fluentui-angular/rating';

@Component({
  selector: 'sb-rating-playground',
  imports: [FuiRating, FuiRatingDisplay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './rating-playground.html',
})
export class RatingPlayground {
  readonly value = input(3.5);
  readonly max = input(5);
  readonly step = input<FuiRatingStep>(0.5);
  readonly size = input<FuiRatingSize>('extra-large');
  readonly color = input<FuiRatingColor>('neutral');
}
