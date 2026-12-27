import { CdkConnectedOverlay, type ConnectedPosition } from '@angular/cdk/overlay';
import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  ViewEncapsulation,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { injectPopupLocation } from '@neko3cs/ngx-fluentui-angular/core';
import { FluentOverlayTheme } from '@neko3cs/ngx-fluentui-angular/theme';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

const POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 2 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -2 },
];

/**
 * Popup option list rendered inside {@link FuiTagPicker}.
 */
@Component({
  selector: 'fui-tag-picker-list',
  imports: [CdkConnectedOverlay, FluentOverlayTheme],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker-list.html',
})
export class FuiTagPickerList {
  protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);
  protected readonly popupLocation = injectPopupLocation(this.ctx.inline);
  private readonly listboxEl = viewChild<ElementRef<HTMLElement>>('listbox');

  protected readonly positions = POSITIONS;
  // CDK ignores minHeight: 0; use 1 so the pane shrinks in short viewports without clipping.
  protected readonly popupMinHeight = 1;
  protected readonly popupMargin = 4;
  protected readonly isOpen = computed(
    () =>
      this.browser && !this.ctx.noPopover() && this.ctx.open() && this.ctx.controlOrigin() !== null,
  );

  protected onPositionChange(): void {
    const activeId = this.ctx.activeOptionId();
    if (!activeId) {
      return;
    }
    const activeEl = this.listboxEl()?.nativeElement.querySelector<HTMLElement>(
      `#${CSS.escape(activeId)}`,
    );
    activeEl?.scrollIntoView?.({ block: 'nearest' });
  }

  protected onOutsideClick(event: MouseEvent): void {
    const originEl = this.ctx.controlOrigin()?.nativeElement;
    if (originEl && originEl.contains(event.target as Node)) {
      return;
    }
    this.ctx.setOpen(false);
  }

  protected onDetach(): void {
    if (this.ctx.open()) {
      this.ctx.setOpen(false);
    }
  }
}
