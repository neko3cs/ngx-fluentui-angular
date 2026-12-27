import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FUI_TAG_GROUP_CONTEXT,
  type FuiTagAppearance,
  type FuiTagGroupContext,
  type FuiTagGroupRole,
  type FuiTagSize,
} from '@neko3cs/ngx-fluentui-angular/tags';
import { FUI_TAG_PICKER_CONTEXT } from './tag-picker-context';

const FOCUSABLE_TAG_SELECTOR =
  'button.fui-tag__surface:not(:disabled), button.fui-interaction-tag-primary:not(:disabled), button.fui-interaction-tag-secondary:not(:disabled)';

/**
 * Tag group container rendered inside {@link FuiTagPickerControl} for selected tags.
 *
 * Provides `FUI_TAG_GROUP_CONTEXT` so child `<fui-tag>` / `<fui-interaction-tag>` items are
 * dismissible by default, sync removal back to {@link FuiTagPicker}, and support keyboard
 * navigation between tags and the picker input.
 */
@Component({
  selector: 'fui-tag-picker-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tag-picker.css',
  templateUrl: './tag-picker-group.html',
  providers: [
    {
      provide: FUI_TAG_GROUP_CONTEXT,
      useFactory: (): FuiTagGroupContext => {
        const group = inject(FuiTagPickerGroup);
        return {
          appearance: signal<FuiTagAppearance>('filled'),
          size: group.tagSize,
          role: signal<FuiTagGroupRole>('listbox'),
          disabled: group.disabled,
          dismissible: signal(true),
          selectable: signal(false),
          selectedValues: signal<readonly string[]>([]),
          requestDismiss: (value, sourceEl) => group.onTagDismiss(value, sourceEl),
          toggleSelection: () => undefined,
        };
      },
    },
  ],
  host: {
    class: 'fui-tag-picker-group',
    role: 'listbox',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTagPickerGroup {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ctx = inject(FUI_TAG_PICKER_CONTEXT);
  private readonly directionality = inject(Directionality, { optional: true });

  /** @internal */
  readonly disabled = this.ctx.disabled;
  /** @internal */
  readonly tagSize = computed<FuiTagSize>(() => {
    switch (this.ctx.size()) {
      case 'extra-large':
        return 'medium';
      case 'large':
        return 'small';
      default:
        return 'extra-small';
    }
  });

  constructor() {
    this.ctx.registerGroup(this.hostElement);
    inject(DestroyRef).onDestroy(() => this.ctx.registerGroup(null));
  }

  /** @internal */
  onTagDismiss(value: string, sourceElement: HTMLElement): void {
    const neighbor = this.findNeighborAfterDismiss(sourceElement);
    this.ctx.removeOption(value);
    if (neighbor && neighbor.isConnected) {
      neighbor.focus();
    } else {
      this.ctx.focusTrigger();
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (!target) {
      return;
    }
    const focusables = Array.from(
      this.hostElement.querySelectorAll<HTMLElement>(FOCUSABLE_TAG_SELECTOR),
    );
    const index = focusables.indexOf(target);
    if (index === -1) {
      return;
    }

    const isRtl = this.directionality?.value === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === nextKey) {
      event.preventDefault();
      if (index + 1 < focusables.length) {
        focusables[index + 1].focus();
      } else {
        this.ctx.focusTrigger();
      }
    } else if (event.key === prevKey) {
      event.preventDefault();
      if (index > 0) {
        focusables[index - 1].focus();
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusables[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      this.ctx.focusTrigger();
    }
  }

  private findNeighborAfterDismiss(sourceElement: HTMLElement): HTMLElement | null {
    const focusables = Array.from(
      this.hostElement.querySelectorAll<HTMLElement>(FOCUSABLE_TAG_SELECTOR),
    );
    const currentTagRoot = sourceElement.closest('fui-tag, fui-interaction-tag');
    const sourceIndex = focusables.indexOf(sourceElement);
    if (sourceIndex === -1) {
      return null;
    }

    for (let i = sourceIndex + 1; i < focusables.length; i++) {
      if (focusables[i].closest('fui-tag, fui-interaction-tag') !== currentTagRoot) {
        return focusables[i];
      }
    }
    for (let i = sourceIndex - 1; i >= 0; i--) {
      if (focusables[i].closest('fui-tag, fui-interaction-tag') !== currentTagRoot) {
        return focusables[i];
      }
    }
    return null;
  }
}
