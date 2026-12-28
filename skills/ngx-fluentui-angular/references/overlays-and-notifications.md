# Overlays and Notifications

All overlay components propagate `<fui-fluent-provider>` subtree themes and `dir` automatically.

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Notes |
| --- | --- | --- | --- |
| `/message-bar` | `FuiMessageBar`, `FuiMessageBarTitle`, `FuiMessageBarBody`, `FuiMessageBarActions`, `FuiMessageBarContainerAction`, `FuiMessageBarGroup`, `FuiMessageBarIcon`, `FuiMessageBarIntent`, `FuiMessageBarLayout`, `FuiMessageBarPoliteness`, `FuiMessageBarShape` | `fui-message-bar`, `fui-message-bar-title`, `fui-message-bar-body`, `fui-message-bar-actions`, `[fuiMessageBarContainerAction]`, `fui-message-bar-group`, `[fuiMessageBarIcon]` | `intent`: `'info' \| 'warning' \| 'error' \| 'success'`. Dismissing is controlled by consumer state (`@if`) |
| `/toast` | `FuiToastService`, `FuiToaster`, `FuiToast`, `FuiToastTitle`, `FuiToastTitleAction`, `FuiToastTitleMedia`, `FuiToastBody`, `FuiToastBodySubtitle`, `FuiToastFooter`, `FuiToastTrigger`, `FuiToastOptions`, `FuiToastPosition`, `FuiToastIntent`, `FuiToastRef` | `fui-toaster`, `fui-toast`, `fui-toast-title`, `fui-toast-body`, `fui-toast-footer`, `[fuiToastTrigger]`, `[fuiToastTitleAction]`, `[fuiToastTitleMedia]`, `[fuiToastBodySubtitle]` | Place `<fui-toaster />` once (or with `toasterId` / `inline`) and dispatch string or `TemplateRef` via `FuiToastService.dispatchToast()` |
| `/tooltip` | `FuiTooltip`, `FuiTooltipAppearance`, `FuiTooltipRelationship`, `FuiPositioning` | `[fuiTooltip]` | All inputs have `fuiTooltip` prefix: `fuiTooltip` (required), `fuiTooltipRelationship` (required: `'label' \| 'description' \| 'inaccessible'`), `[(fuiTooltipVisible)]`, `fuiTooltipAppearance`, `fuiTooltipPositioning`, `fuiTooltipWithArrow`, `fuiTooltipShowDelay`, `fuiTooltipHideDelay` |
| `/popover` | `FuiPopover`, `FuiPopoverTrigger`, `FuiPopoverSurface`, `FuiPopoverAppearance`, `FuiPopoverSize`, `FuiPositioning` | `fui-popover`, `[fuiPopoverTrigger]`, `ng-template[fuiPopoverSurface]` | Supports `[(open)]`, `positioning`, `withArrow`, `trapFocus`, `openOnHover`, `openOnContext`, `inline`, `coverTarget` |
| `/dialog` | `FuiDialog`, `FuiDialogTrigger`, `FuiDialogSurface`, `FuiDialogBody`, `FuiDialogTitle`, `FuiDialogTitleAction`, `FuiDialogContent`, `FuiDialogActions`, `FuiDialogOpenChange`, `FuiModalType` | `fui-dialog`, `[fuiDialogTrigger]`, `ng-template[fuiDialogSurface]`, `fui-dialog-body`, `fui-dialog-title`, `[fuiDialogTitleAction]`, `fui-dialog-content`, `fui-dialog-actions` | `modalType`: `'modal' \| 'non-modal' \| 'alert'`; `(beforeOpenChange)` fires on **both open and close** — check `!$event.open` to block closing only; keep DOM state with `[unmountOnClose]="false"` |
| `/drawer` | `FuiDrawer`, `FuiOverlayDrawer`, `FuiInlineDrawer`, `FuiDrawerContent`, `FuiDrawerHeader`, `FuiDrawerHeaderNavigation`, `FuiDrawerHeaderTitle`, `FuiDrawerHeaderAction`, `FuiDrawerBody`, `FuiDrawerFooter`, `FuiDialogTrigger`, `FuiDrawerMountNode`, `FuiDrawerPosition`, `FuiDrawerSize`, `FuiDrawerType` | `fui-drawer`, `fui-overlay-drawer`, `fui-inline-drawer`, `ng-template[fuiDrawerContent]`, `fui-drawer-header`, `fui-drawer-header-navigation`, `fui-drawer-header-title`, `[fuiDrawerHeaderAction]`, `fui-drawer-body`, `fui-drawer-footer` | `mountNode` accepts `HTMLElement`, `{ element?, className? }`, or `null`. **Important**: `fui-drawer` and `fui-inline-drawer` have **no `<ng-content>`** — place toggle triggers outside and bind `[(open)]`; `fuiDialogTrigger` inside an inline drawer does not close it |
| `/teaching-popover` | `FuiTeachingPopover`, `FuiTeachingPopoverTrigger`, `FuiTeachingPopoverSurface`, `FuiTeachingPopoverHeader`, `FuiTeachingPopoverTitle`, `FuiTeachingPopoverBody`, `FuiTeachingPopoverFooter`, `FuiTeachingPopoverCarousel`, `FuiTeachingPopoverCarouselCard`, `FuiTeachingPopoverCarouselNav`, `FuiTeachingPopoverCarouselNavButton`, `FuiTeachingPopoverCarouselPageCount`, `FuiTeachingPopoverCarouselFooter`, `FuiTeachingPopoverCarouselFooterButton` | `fui-teaching-popover`, `[fuiTeachingPopoverTrigger]`, `ng-template[fuiTeachingPopoverSurface]`, `fui-teaching-popover-header`, `fui-teaching-popover-title`, `fui-teaching-popover-body`, `fui-teaching-popover-footer`, `fui-teaching-popover-carousel`, `fui-teaching-popover-carousel-card`, `fui-teaching-popover-carousel-nav`, `button[fuiTeachingPopoverCarouselNavButton]`, `fui-teaching-popover-carousel-page-count`, `fui-teaching-popover-carousel-footer`, `button[fuiTeachingPopoverCarouselFooterButton]` | Multi-step onboarding popover built on `/popover`; must use `ng-template[fuiTeachingPopoverSurface]` (not `fuiPopoverSurface`) |

## Key Usage Patterns

### Dialog with `beforeOpenChange` Cancellation (Close-Only Guard)

```html
<fui-dialog [(open)]="open" (beforeOpenChange)="onBeforeOpenChange($event)">
  <button fuiButton type="button" fuiDialogTrigger>Open dialog</button>
  <ng-template fuiDialogSurface>
    <fui-dialog-body>
      <fui-dialog-title>Confirm</fui-dialog-title>
      <fui-dialog-content>Are you sure?</fui-dialog-content>
      <fui-dialog-actions>
        <button fuiButton type="button" fuiDialogTrigger>Cancel</button>
        <button fuiButton type="button" appearance="primary" (click)="confirm()">OK</button>
      </fui-dialog-actions>
    </fui-dialog-body>
  </ng-template>
</fui-dialog>
```

```ts
protected onBeforeOpenChange(event: FuiDialogOpenChange): void {
  if (!event.open && this.hasUnsavedChanges()) {
    event.preventDefault();
  }
}
```

### Drawer (`fui-drawer` with External Trigger + `[(open)]`)

```html
<button fuiButton type="button" (click)="drawerOpen.set(!drawerOpen())">Toggle drawer</button>
<fui-drawer [type]="drawerType()" position="end" [(open)]="drawerOpen">
  <ng-template fuiDrawerContent>
    <fui-drawer-header>
      <fui-drawer-header-title>Details</fui-drawer-header-title>
    </fui-drawer-header>
    <fui-drawer-body>Scrollable body content</fui-drawer-body>
    <fui-drawer-footer>
      <button fuiButton type="button" (click)="drawerOpen.set(false)">Close</button>
    </fui-drawer-footer>
  </ng-template>
</fui-drawer>
```

### OverlayDrawer Mounted in a Custom Container

```html
<div #container style="position: relative; overflow: hidden; height: 320px;">
  <fui-overlay-drawer
    position="end"
    [mountNode]="{ element: container, className: 'panel-drawer-host' }"
    [(open)]="drawerOpen"
  >
    <button fuiButton type="button" fuiDialogTrigger>Open drawer</button>
    <ng-template fuiDrawerContent>
      <fui-drawer-header>
        <fui-drawer-header-title>Details</fui-drawer-header-title>
      </fui-drawer-header>
      <fui-drawer-body>Content</fui-drawer-body>
    </ng-template>
  </fui-overlay-drawer>
</div>
```

### TeachingPopover with Carousel

```html
<fui-teaching-popover withArrow>
  <button fuiButton type="button" fuiTeachingPopoverTrigger>Tour</button>
  <ng-template fuiTeachingPopoverSurface>
    <fui-teaching-popover-header>What's new</fui-teaching-popover-header>
    <fui-teaching-popover-carousel>
      <fui-teaching-popover-carousel-card [value]="0">
        <fui-teaching-popover-title>Step 1</fui-teaching-popover-title>
        <fui-teaching-popover-body>First tip.</fui-teaching-popover-body>
      </fui-teaching-popover-carousel-card>
      <fui-teaching-popover-carousel-card [value]="1">
        <fui-teaching-popover-title>Step 2</fui-teaching-popover-title>
        <fui-teaching-popover-body>Second tip.</fui-teaching-popover-body>
      </fui-teaching-popover-carousel-card>
      <fui-teaching-popover-carousel-footer next="Next" previous="Back" finish="Done">
        <fui-teaching-popover-carousel-page-count />
      </fui-teaching-popover-carousel-footer>
    </fui-teaching-popover-carousel>
  </ng-template>
</fui-teaching-popover>
```

### Controlled Tooltip

```html
<button
  fuiButton
  type="button"
  fuiTooltip="Saved to cloud"
  fuiTooltipRelationship="description"
  fuiTooltipWithArrow
  [(fuiTooltipVisible)]="tipVisible"
>
  Status
</button>
```

### Toast Service (String and Rich Template)

```html
<fui-toaster position="bottom-end" />
<button fuiButton type="button" (click)="notify(richToast)">Save</button>

<ng-template #richToast>
  <fui-toast>
    <fui-toast-title>Saved</fui-toast-title>
    <fui-toast-body>Your changes were synced.</fui-toast-body>
    <fui-toast-footer>
      <button fuiLink type="button" fuiToastTrigger>Dismiss</button>
    </fui-toast-footer>
  </fui-toast>
</ng-template>
```

```ts
private readonly toast = inject(FuiToastService);

notify(tpl: TemplateRef<unknown>): void {
  this.toast.dispatchToast(tpl, { intent: 'success', timeout: 4000 });
}
```

### Dismissible MessageBar

```html
@if (showBanner()) {
  <fui-message-bar intent="warning">
    <fui-message-bar-body>
      <fui-message-bar-title>Heads up</fui-message-bar-title>
      Maintenance starts at 02:00 UTC.
    </fui-message-bar-body>
    <fui-message-bar-actions>
      <button
        fuiMessageBarContainerAction
        fuiButton
        type="button"
        appearance="transparent"
        iconOnly
        aria-label="Dismiss"
        (click)="showBanner.set(false)"
      >
        <svg fuiButtonIcon viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M4.09 4.22a.5.5 0 0 1 .7-.07L10 9.29l5.15-5.14a.5.5 0 1 1 .7.7L10.71 10l5.14 5.15a.5.5 0 0 1-.7.7L10 10.71l-5.15 5.14a.5.5 0 0 1-.7-.7L9.29 10 4.15 4.85a.5.5 0 0 1-.06-.63z" />
        </svg>
      </button>
    </fui-message-bar-actions>
  </fui-message-bar>
}
```
