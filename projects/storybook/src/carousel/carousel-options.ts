import type {
  FuiCarouselAppearance,
  FuiCarouselNavAppearance,
  FuiCarouselNavContainerLayout,
} from '@neko3cs/ngx-fluentui-angular/carousel';

export const CAROUSEL_APPEARANCES: readonly FuiCarouselAppearance[] = ['flat', 'elevated'];

export const CAROUSEL_NAV_LAYOUTS: readonly FuiCarouselNavContainerLayout[] = [
  'inline',
  'inline-wide',
  'overlay',
  'overlay-wide',
  'overlay-expanded',
];

export const CAROUSEL_NAV_APPEARANCES: readonly FuiCarouselNavAppearance[] = ['default', 'brand'];

export const CAROUSEL_SLIDES = [
  { id: '1', label: 'Slide 1', background: 'var(--colorBrandBackground2)' },
  { id: '2', label: 'Slide 2', background: 'var(--colorPaletteTealBackground2)' },
  { id: '3', label: 'Slide 3', background: 'var(--colorPaletteRoyalBlueBackground2)' },
] as const;
