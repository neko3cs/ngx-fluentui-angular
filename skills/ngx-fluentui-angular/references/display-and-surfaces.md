# Display, Surfaces, and Loading

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Notes |
| --- | --- | --- | --- |
| `/text` | `FuiText`, `FuiTextPreset`, `FuiTextSize`, `FuiTextWeight`, `FuiTextFont`, `FuiTextAlign` | `[fuiText]` | Use `preset` for Fluent 2 ramps (`'caption1'`, `'caption2'`, `'body1'`, `'body1Strong'`, `'body2'`, `'subtitle1'`, `'subtitle2'`, `'title1'`, `'title2'`, `'title3'`, `'largeTitle'`, `'display'`). Bind numeric `size` via `[size]="400"` |
| `/divider` | `FuiDivider`, `FuiDividerAppearance`, `FuiDividerAlignContent` | `fui-divider` | Supports `vertical`, `inset`, `appearance` (`'default' \| 'subtle' \| 'brand' \| 'strong'`), `alignContent` |
| `/badge` | `FuiBadge`, `FuiBadgeIcon`, `FuiCounterBadge`, `FuiPresenceBadge`, `FuiBadgeAppearance`, `FuiBadgeColor`, `FuiBadgeShape`, `FuiBadgeSize`, `FuiPresenceStatus` | `fui-badge`, `[fuiBadgeIcon]`, `fui-counter-badge`, `fui-presence-badge` | `FuiCounterBadge` supports `[count]`, `[overflowCount]`, `showZero`, `dot` |
| `/avatar` | `FuiAvatar`, `FuiAvatarIcon`, `FuiAvatarGroup`, `FuiAvatarGroupItem`, `FuiAvatarGroupPopover`, `FuiAvatarGroupPopoverIndicator`, `FuiAvatarColor`, `FuiAvatarShape`, `FuiAvatarSize`, `FuiAvatarActive`, `FuiAvatarActiveAppearance` | `fui-avatar`, `[fuiAvatarIcon]`, `fui-avatar-group`, `fui-avatar-group-item`, `fui-avatar-group-popover` | Supports `name` (auto initials), `image`, `presence` (`FuiPresenceStatus`), `outOfOffice`, `active` (`'active' \| 'inactive' \| 'unset'` — **not** boolean), `color="colorful"`, numeric `[size]="40"` |
| `/persona` | `FuiPersona`, `FuiPersonaSize`, `FuiPersonaTextPosition` | `fui-persona` | Combines `FuiAvatar` with `name`, `secondaryText`, `tertiaryText`, `quaternaryText`, `presence`, `outOfOffice` |
| `/image` | `FuiImage`, `FuiImageFit`, `FuiImageShape` | `img[fuiImage]` | Supports `fit`, `shape`, `bordered`, `shadow`, `block` |
| `/card` | `FuiCard`, `FuiCardHeader`, `FuiCardHeaderImage`, `FuiCardHeaderDescription`, `FuiCardHeaderAction`, `FuiCardPreview`, `FuiCardPreviewLogo`, `FuiCardFooter`, `FuiCardFooterAction`, `FuiCardFloatingAction`, `FuiCardAppearance`, `FuiCardSize`, `FuiCardOrientation`, `FuiCardFocusMode` | `fui-card`, `fui-card-header`, `[fuiCardHeaderImage]`, `[fuiCardHeaderDescription]`, `[fuiCardHeaderAction]`, `fui-card-preview`, `[fuiCardPreviewLogo]`, `fui-card-footer`, `[fuiCardFooterAction]`, `[fuiCardFloatingAction]` | Set `interactive` explicitly on clickable cards (default `focusMode` is `'no-tab'` when `interactive`, `'off'` otherwise); `selectable` + `[(selected)]` for selectable cards |
| `/spinner` | `FuiSpinner`, `FuiSpinnerAppearance`, `FuiSpinnerLabelPosition`, `FuiSpinnerSize` | `fui-spinner` | Supports `delay` (ms before showing), `label`, `labelPosition`, `size`, `appearance` |
| `/progress` | `FuiProgressBar`, `FuiProgressBarColor`, `FuiProgressBarShape`, `FuiProgressBarThickness` | `fui-progress-bar` | **`max` defaults to `1`** (pass `[value]="0.5"` for 50%, or set `[max]="100"`). Omit `value` for indeterminate bar |
| `/skeleton` | `FuiSkeleton`, `FuiSkeletonItem`, `FuiSkeletonAnimation`, `FuiSkeletonAppearance`, `FuiSkeletonItemShape`, `FuiSkeletonItemSize` | `fui-skeleton`, `fui-skeleton-item` | Place `<fui-skeleton-item>` inside `<fui-skeleton>`; bind numeric `size` via `[size]="24"` |
| `/tags` | `FuiTag`, `FuiTagGroup`, `FuiInteractionTag`, `FuiInteractionTagPrimary`, `FuiInteractionTagSecondary`, `FuiTagIcon`, `FuiTagMedia`, `FuiTagSecondaryText`, `FuiTagAppearance`, `FuiTagShape`, `FuiTagSize` | `fui-tag`, `fui-tag-group`, `fui-interaction-tag`, `button[fuiInteractionTagPrimary]`, `button[fuiInteractionTagSecondary]`, `[fuiTagIcon]`, `[fuiTagMedia]`, `[fuiTagSecondaryText]` | **`dismissible` is required** on `fui-tag` for `(dismiss)` to emit |
| `/accordion` | `FuiAccordion`, `FuiAccordionItem`, `FuiAccordionHeader`, `FuiAccordionPanel`, `FuiAccordionHeaderSize`, `FuiAccordionNavigation`, `FuiAccordionToggleEvent` | `fui-accordion`, `fui-accordion-item`, `fui-accordion-header`, `fui-accordion-panel` | **`value` is required** on `fui-accordion-item`; supports `[(openItems)]`, `multiple`, `collapsible`, `navigation="linear" \| "circular"` |
| `/carousel` | `FuiCarousel`, `FuiCarouselViewport`, `FuiCarouselSlider`, `FuiCarouselCard`, `FuiCarouselNavContainer`, `FuiCarouselNav`, `FuiCarouselNavButton`, `FuiCarouselNavImageButton`, `FuiCarouselButton`, `FuiCarouselAutoplayButton` | `fui-carousel`, `fui-carousel-viewport`, `fui-carousel-slider`, `fui-carousel-card`, `fui-carousel-nav-container`, `fui-carousel-nav`, `button[fuiCarouselNavButton]`, `button[fuiCarouselNavImageButton]`, `button[fuiCarouselButton]`, `button[fuiCarouselAutoplayButton]` | Zero external dependencies; supports `[(activeIndex)]`, `circular`, `draggable`, `groupSize`, `[autoplayInterval]`. **Note**: `autoplayInterval` alone does not auto-start — pair with `button[fuiCarouselAutoplayButton]` `[(checked)]` |

## Key Usage Patterns

### Selectable Card with Floating Checkbox

```html
<fui-card selectable [(selected)]="selected">
  <fui-checkbox fuiCardFloatingAction aria-label="Select item" [(checked)]="selected" />
  <fui-card-header>
    <fui-avatar fuiCardHeaderImage name="Design Doc" shape="square" color="colorful" />
    Design Doc
    <span fuiCardHeaderDescription>Updated 2 hours ago</span>
  </fui-card-header>
  <fui-card-footer>
    <button fuiButton type="button">Open</button>
  </fui-card-footer>
</fui-card>
```

### Typography Presets

```html
<h1 fuiText preset="title1" block>Dashboard</h1>
<p fuiText preset="body1" block>Overview of recent activity.</p>
<span fuiText preset="caption1">Last synced 5m ago</span>
```
