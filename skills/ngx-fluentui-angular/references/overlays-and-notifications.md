# Overlays and Notifications

All overlay components propagate `<fui-fluent-provider>` subtree themes and `dir` automatically.

## Entry Point Reference

| Entry point | Classes / Types | Selectors | Notes |
| --- | --- | --- | --- |
| `/message-bar` | `FuiMessageBar`, `FuiMessageBarTitle`, `FuiMessageBarBody`, `FuiMessageBarActions`, `FuiMessageBarContainerAction`, `FuiMessageBarGroup`, `FuiMessageBarIcon`, `FuiMessageBarIntent`, `FuiMessageBarLayout`, `FuiMessageBarPoliteness`, `FuiMessageBarShape` | `fui-message-bar`, `fui-message-bar-title`, `fui-message-bar-body`, `fui-message-bar-actions`, `[fuiMessageBarContainerAction]`, `fui-message-bar-group`, `[fuiMessageBarIcon]` | `intent`: `'info' \| 'warning' \| 'error' \| 'success'` |
| `/toast` | `FuiToastService`, `FuiToaster`, `FuiToast`, `FuiToastTitle`, `FuiToastTitleAction`, `FuiToastTitleMedia`, `FuiToastBody`, `FuiToastBodySubtitle`, `FuiToastFooter`, `FuiToastTrigger`, `FuiToastOptions`, `FuiToastPosition`, `FuiToastIntent`, `FuiToastRef` | `fui-toaster`, `fui-toast`, `fui-toast-title`, `fui-toast-body`, `fui-toast-footer`, `[fuiToastTrigger]`, `[fuiToastTitleAction]`, `[fuiToastTitleMedia]`, `[fuiToastBodySubtitle]` | Place `<fui-toaster />` once (or with `toasterId` / `inline`) and dispatch via `FuiToastService.dispatchToast()` |
| `/tooltip` | `FuiTooltip`, `FuiTooltipAppearance`, `FuiTooltipRelationship`, `FuiPositioning` | `[fuiTooltip]` | All inputs have `fuiTooltip` prefix: `fuiTooltip` (required), `fuiTooltipRelationship` (required: `'label' \| 'description' \| 'inaccessible'`), `[(fuiTooltipVisible)]`, `fuiTooltipAppearance`, `fuiTooltipPositioning`, `fuiTooltipWithArrow`, `fuiTooltipShowDelay`, `fuiTooltipHideDelay` |
| `/popover` | `FuiPopover`, `FuiPopoverTrigger`, `FuiPopoverSurface`, `FuiPopoverAppearance`, `FuiPopoverSize`, `FuiPositioning` | `fui-popover`, `[fuiPopoverTrigger]`, `ng-template[fuiPopoverSurface]` | Supports `[(open)]`, `positioning`, `withArrow`, `trapFocus`, `openOnHover`, `openOnContext`, `inline`, `coverTarget` |
| `/dialog` | `FuiDialog`, `FuiDialogTrigger`, `FuiDialogSurface`, `FuiDialogBody`, `FuiDialogTitle`, `FuiDialogTitleAction`, `FuiDialogContent`, `FuiDialogActions`, `FuiDialogOpenChange`, `FuiModalType` | `fui-dialog`, `[fuiDialogTrigger]`, `ng-template[fuiDialogSurface]`, `fui-dialog-body`, `fui-dialog-title`, `[fuiDialogTitleAction]`, `fui-dialog-content`, `fui-dialog-actions` | `modalType`: `'modal' \| 'non-modal' \| 'alert'`; cancel close via `(beforeOpenChange)="e.preventDefault()"`; keep DOM state with `[unmountOnClose]="false"` |
| `/drawer` | `FuiDrawer`, `FuiOverlayDrawer`, `FuiInlineDrawer`, `FuiDrawerContent`, `FuiDrawerHeader`, `FuiDrawerHeaderNavigation`, `FuiDrawerHeaderTitle`, `FuiDrawerHeaderAction`, `FuiDrawerBody`, `FuiDrawerFooter`, `FuiDialogTrigger`, `FuiDrawerMountNode`, `FuiDrawerPosition`, `FuiDrawerSize`, `FuiDrawerType` | `fui-drawer`, `fui-overlay-drawer`, `fui-inline-drawer`, `ng-template[fuiDrawerContent]`, `fui-drawer-header`, `fui-drawer-header-navigation`, `fui-drawer-header-title`, `[fuiDrawerHeaderAction]`, `fui-drawer-body`, `fui-drawer-footer` | `mountNode` accepts `HTMLElement`, `{ element?, className? }`, or `null`; `FuiDrawer` switches between `type="overlay"` and `type="inline"` |
| `/teaching-popover` | `FuiTeachingPopover`, `FuiTeachingPopoverTrigger`, `FuiTeachingPopoverSurface`, `FuiTeachingPopoverHeader`, `FuiTeachingPopoverTitle`, `FuiTeachingPopoverBody`, `FuiTeachingPopoverFooter`, `FuiTeachingPopoverCarousel`, `FuiTeachingPopoverCarouselCard`, `FuiTeachingPopoverCarouselNav`, `FuiTeachingPopoverCarouselNavButton`, `FuiTeachingPopoverCarouselPageCount`, `FuiTeachingPopoverCarouselFooter`, `FuiTeachingPopoverCarouselFooterButton` | `fui-teaching-popover`, `[fuiTeachingPopoverTrigger]`, `ng-template[fuiTeachingPopoverSurface]`, `fui-teaching-popover-*` | Multi-step onboarding popover built on `/popover` |

## Key Usage Patterns

### Dialog with `beforeOpenChange` Cancellation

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

### Drawer Mounted in a Custom Container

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

### Toast Service

```html
<fui-toaster position="bottom-end" />
<button fuiButton type="button" (click)="notify()">Save</button>
```

```ts
private readonly toast = inject(FuiToastService);

notify(): void {
  this.toast.dispatchToast('Saved successfully', { intent: 'success', timeout: 3000 });
}
```
