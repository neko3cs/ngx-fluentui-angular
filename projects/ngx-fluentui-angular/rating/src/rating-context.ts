import { Directive, InjectionToken, type Signal, TemplateRef, inject } from '@angular/core';

/** Color variant for {@link FuiRating} and {@link FuiRatingDisplay}, matching `@fluentui/react-rating` v9. */
export type FuiRatingColor = 'neutral' | 'brand' | 'marigold';

/** Size variant for {@link FuiRating} and {@link FuiRatingDisplay}. */
export type FuiRatingSize = 'small' | 'medium' | 'large' | 'extra-large';

/** Step increment for {@link FuiRating}. */
export type FuiRatingStep = 0.5 | 1;

/** Function that produces the accessible label for each rating value. */
export type FuiRatingItemLabelFn = (value: number) => string;

/** Custom filled icon template for {@link FuiRating} or {@link FuiRatingDisplay}. */
@Directive({ selector: 'ng-template[fuiRatingIconFilled]' })
export class FuiRatingIconFilled {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Custom outline (unselected) icon template for {@link FuiRating}. */
@Directive({ selector: 'ng-template[fuiRatingIconOutline]' })
export class FuiRatingIconOutline {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** @internal */
export interface FuiRatingContext {
  readonly interactive: boolean;
  readonly name: Signal<string>;
  readonly value: Signal<number>;
  readonly hoveredValue: Signal<number | undefined>;
  readonly step: Signal<FuiRatingStep>;
  readonly size: Signal<FuiRatingSize>;
  readonly color: Signal<FuiRatingColor>;
  readonly compact: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
  readonly itemLabel: Signal<FuiRatingItemLabelFn>;
  readonly iconFilledTemplate: Signal<TemplateRef<unknown> | null>;
  readonly iconOutlineTemplate: Signal<TemplateRef<unknown> | null>;
  selectValue(value: number): void;
  setHoveredValue(value: number | undefined): void;
}

/** @internal */
export const FUI_RATING_CONTEXT = new InjectionToken<FuiRatingContext>('FUI_RATING_CONTEXT');
