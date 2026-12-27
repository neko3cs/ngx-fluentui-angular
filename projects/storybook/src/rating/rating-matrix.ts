import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FuiRating, FuiRatingDisplay } from '@neko3cs/ngx-fluentui-angular/rating';
import { RATING_COLORS, RATING_SIZES } from './rating-options';

@Component({
  selector: 'sb-rating-matrix',
  imports: [FuiRating, FuiRatingDisplay],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './rating-matrix.html',
})
export class RatingMatrix {
  protected readonly colors = RATING_COLORS;
  protected readonly sizes = RATING_SIZES;
}
