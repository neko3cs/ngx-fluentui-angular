import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

/** Visual appearance for {@link FuiTabList}, matching `@fluentui/react-components` v9. */
export type FuiTabListAppearance = 'transparent' | 'subtle' | 'subtle-circular' | 'filled-circular';

/** Size variant for {@link FuiTabList}. */
export type FuiTabListSize = 'small' | 'medium' | 'large';

// durationSlow and curveDecelerateMax of the Fluent 2 tokens.
const INDICATOR_ANIMATION: KeyframeAnimationOptions = {
  duration: 300,
  easing: 'cubic-bezier(0.1,0.9,0.2,1)',
  pseudoElement: '::after',
};

/** Marks an element to be projected into the icon slot of {@link FuiTab}. */
@Directive({ selector: '[fuiTabIcon]' })
export class FuiTabIcon {}

/**
 * Fluent 2 TabList following `@fluentui/react-components` v9. Contains `<button fuiTab>` elements;
 * show the matching panel (`role="tabpanel"`) depending on `selectedValue`.
 *
 * The list is one tab stop. Arrow keys, Home and End move the focus; Enter and Space select the
 * focused tab, unless `selectTabOnFocus` is set.
 */
@Component({
  selector: 'fui-tab-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tabs.css',
  templateUrl: './tab-list.html',
  host: {
    role: 'tablist',
    '[class]': "'fui-tab-list fui-tab-list--' + size() + ' fui-tab-list--' + appearance()",
    '[class.fui-tab-list--circular]': 'isCircular()',
    '[class.fui-tab-list--vertical]': 'vertical()',
    '[class.fui-tab-list--reserve]': 'reserveSelectedTabSpace()',
    '[attr.aria-orientation]': "vertical() ? 'vertical' : 'horizontal'",
    '(keydown)': 'onKeyDown($event)',
  },
})
export class FuiTabList {
  private readonly directionality = inject(Directionality);
  private readonly tabs = contentChildren<FuiTab>(
    forwardRef(() => FuiTab),
    { descendants: true },
  );
  private previousTab: FuiTab | null = null;

  /** `value` of the selected tab (two-way bindable). */
  readonly selectedValue = model<string | undefined>(undefined);

  /** Visual appearance. Defaults to `'transparent'`. */
  readonly appearance = input<FuiTabListAppearance>('transparent');

  /** Size. Defaults to `'medium'`. */
  readonly size = input<FuiTabListSize>('medium');

  /** Stacks the tabs vertically. */
  readonly vertical = input(false, { transform: booleanAttribute });

  /** Disables all tabs. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Selects tabs as soon as they are focused. */
  readonly selectTabOnFocus = input(false, { transform: booleanAttribute });

  /** Prevents the layout from shifting when a tab becomes bold. Defaults to `true`. */
  readonly reserveSelectedTabSpace = input(true, { transform: booleanAttribute });

  /** The circular appearances show the selection with the color instead of an indicator. */
  protected readonly isCircular = computed(() => this.appearance().endsWith('-circular'));

  /** Tab that has the focus. @internal */
  readonly focused = signal<FuiTab | null>(null);
  /** Tab in the tab order: the focused one, else the selected or first enabled one. @internal */
  readonly tabStop = computed(() => {
    const enabled = this.tabs().filter((tab) => !tab.isDisabled());
    return (
      enabled.find((tab) => tab === this.focused()) ??
      enabled.find((tab) => tab.selected()) ??
      enabled[0]
    );
  });

  constructor() {
    // Slides the indicator from the previously selected tab to the selected one.
    afterRenderEffect({
      read: () => {
        const tab = this.tabs().find((item) => item.selected()) ?? null;
        const previous = this.previousTab;
        this.previousTab = tab;
        untracked(() => {
          if (tab && previous?.element.isConnected && tab !== previous && !this.isCircular()) {
            tab.animateIndicatorFrom(previous, this.vertical());
          }
        });
      },
    });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const enabled = this.tabs().filter((tab) => !tab.isDisabled());
    const index = enabled.findIndex((tab) => tab.element.contains(event.target as Node));
    const isRtl = this.directionality.valueSignal() === 'rtl';
    const targets: Record<string, number> = this.vertical()
      ? { ArrowDown: index + 1, ArrowUp: index - 1 }
      : { ArrowRight: index + (isRtl ? -1 : 1), ArrowLeft: index + (isRtl ? 1 : -1) };
    const target = { ...targets, Home: 0, End: enabled.length - 1 }[event.key];
    if (index !== -1 && target !== undefined) {
      event.preventDefault();
      enabled[(target + enabled.length) % enabled.length].element.focus();
    }
  }
}

/** Tab in {@link FuiTabList}. Set `aria-controls` to the ID of its panel. */
@Component({
  selector: 'button[fuiTab]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './tab.html',
  host: {
    class: 'fui-tab',
    role: 'tab',
    type: 'button',
    '[class.fui-tab--selected]': 'selected()',
    '[attr.aria-selected]': 'selected()',
    '[attr.tabindex]': "list.tabStop() === this ? '0' : '-1'",
    '[disabled]': 'isDisabled()',
    '(click)': 'select()',
    '(focus)': 'list.focused.set(this);onFocus()',
    '(blur)': 'list.focused.set(null)',
  },
})
export class FuiTab {
  protected readonly list = inject(FuiTabList);
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  /** Text rendered invisibly in bold to reserve the space of the selected state. */
  protected readonly reservedText = signal('');

  /**
   * Value of `selectedValue` while the tab is selected; must be set on every tab. Not declared as
   * required, because the list reads the tabs before the inputs of all of them are set.
   */
  readonly value = input<string | undefined>(undefined);

  /** Disables the tab. */
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly selected = computed(
    () => this.value() !== undefined && this.list.selectedValue() === this.value(),
  );
  /** Whether this tab or the whole list is disabled. */
  readonly isDisabled = computed(() => this.disabled() || this.list.disabled());

  constructor() {
    afterEveryRender({
      read: () => this.reservedText.set(this.content().nativeElement.textContent.trim()),
    });
  }

  /** @internal */
  animateIndicatorFrom(previous: FuiTab, vertical: boolean): void {
    const from = previous.element.getBoundingClientRect();
    const to = this.element.getBoundingClientRect();
    const [offset, scale] = vertical
      ? [from.top + from.height / 2 - (to.top + to.height / 2), from.height / to.height]
      : [from.left + from.width / 2 - (to.left + to.width / 2), from.width / to.width];
    const prefersReducedMotion =
      this.element.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
        .matches ?? false;
    if (!this.element.animate || !Number.isFinite(scale) || prefersReducedMotion) {
      return;
    }
    const axis = vertical ? 'Y' : 'X';
    this.element.animate(
      [
        { transform: `translate${axis}(${offset}px) scale${axis}(${scale})` },
        { transform: 'none' },
      ],
      INDICATOR_ANIMATION,
    );
  }

  protected select(): void {
    this.list.selectedValue.set(this.value());
  }

  protected onFocus(): void {
    if (this.list.selectTabOnFocus()) {
      this.select();
    }
  }
}
