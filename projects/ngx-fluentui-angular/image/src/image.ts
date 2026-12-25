import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/** How {@link FuiImage} is resized to its box, matching `@fluentui/react-components` v9. */
export type FuiImageFit = 'none' | 'center' | 'contain' | 'cover' | 'default';

/** Shape variant for {@link FuiImage}. */
export type FuiImageShape = 'square' | 'rounded' | 'circular';

/**
 * Fluent 2 Image following `@fluentui/react-components` v9, applied to a native `<img>` (also with
 * `ngSrc`).
 */
@Component({
  selector: 'img[fuiImage]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './image.css',
  templateUrl: './image.html',
  host: {
    '[class]': "'fui-image fui-image--' + shape() + ' fui-image--fit-' + fit()",
    '[class.fui-image--bordered]': 'bordered()',
    '[class.fui-image--shadow]': 'shadow()',
    '[class.fui-image--block]': 'block()',
  },
})
export class FuiImage {
  /** How the image is resized to its box. Defaults to `'default'`. */
  readonly fit = input<FuiImageFit>('default');

  /** Shape. Defaults to `'square'`. */
  readonly shape = input<FuiImageShape>('square');

  /** Adds a border. */
  readonly bordered = input(false, { transform: booleanAttribute });

  /** Adds a shadow. */
  readonly shadow = input(false, { transform: booleanAttribute });

  /** Fills the width of the container. */
  readonly block = input(false, { transform: booleanAttribute });
}
