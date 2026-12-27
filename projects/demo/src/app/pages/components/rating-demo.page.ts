import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, min } from '@angular/forms/signals';
import { FuiButton } from '@neko3cs/ngx-fluentui-angular/button';
import { FuiField } from '@neko3cs/ngx-fluentui-angular/field';
import {
  FuiRating,
  FuiRatingDisplay,
  FuiRatingIconFilled,
  FuiRatingIconOutline,
} from '@neko3cs/ngx-fluentui-angular/rating';
import { DemoLocaleService } from '../../demo-locale.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    JsonPipe,
    FormField,
    FuiButton,
    FuiField,
    FuiRating,
    FuiRatingDisplay,
    FuiRatingIconFilled,
    FuiRatingIconOutline,
  ],
  selector: 'app-rating-demo-page',
  templateUrl: './rating-demo.page.html',
})
export class RatingDemoPage {
  protected readonly demoLocale = inject(DemoLocaleService);
  protected readonly basicScore = signal(3);
  protected readonly halfScore = signal(3.5);
  protected readonly submitted = signal(0);
  protected readonly model = signal({ rating: 0 });
  protected readonly f = form(this.model, (path) => {
    min(path.rating, 1, {
      message: () =>
        this.demoLocale.t('Please select at least 1 star.', '1 つ以上の星を選択してください。'),
    });
  });

  protected readonly starLabel = (value: number): string =>
    this.demoLocale.isJa() ? `${value} つ星` : `${value} stars`;

  protected showError(state: { touched(): boolean; invalid(): boolean }): boolean {
    return state.touched() && state.invalid();
  }

  protected submit(): void {
    if (this.f().valid()) {
      this.submitted.update((n) => n + 1);
    } else {
      this.f().markAsTouched();
    }
  }
}
