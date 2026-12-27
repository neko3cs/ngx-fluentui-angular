import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import type { FuiPositioning } from '@neko3cs/ngx-fluentui-angular/core';
import { FuiPopover, FuiPopoverSurface } from '@neko3cs/ngx-fluentui-angular/popover';
import {
  FUI_TEACHING_POPOVER_CONTEXT,
  type FuiTeachingPopoverAppearance,
  type FuiTeachingPopoverContext,
} from './teaching-popover-context';

/**
 * Surface template for {@link FuiTeachingPopover}:
 * `<ng-template fuiTeachingPopoverSurface aria-label="Tips">...</ng-template>`.
 */
@Directive({
  selector: 'ng-template[fuiTeachingPopoverSurface]',
})
export class FuiTeachingPopoverSurface {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  /** Accessible name of the teaching popover surface. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  /** ID of the element that labels the teaching popover surface. */
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
}

/**
 * Trigger directive for {@link FuiTeachingPopover}. Apply to a `<button>` element.
 */
@Directive({
  selector: '[fuiTeachingPopoverTrigger]',
  host: {
    '[attr.aria-expanded]': 'ctx.open()',
    '(click)': 'onClick($event)',
  },
})
export class FuiTeachingPopoverTrigger {
  /** @internal */
  protected readonly ctx = inject(FUI_TEACHING_POPOVER_CONTEXT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.ctx.registerTrigger(this.element);
    this.destroyRef.onDestroy(() => {
      this.ctx.unregisterTrigger(this.element);
    });
  }

  /** @internal */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented) {
      return;
    }
    this.ctx.toggle();
  }
}

/**
 * Fluent 2 TeachingPopover following `@fluentui/react-teaching-popover` v9.
 *
 * Extends {@link FuiPopover} with onboarding/coaching surface styling, brand appearance,
 * structured header/title/body/footer slots, and optional multi-step carousel walkthroughs.
 */
@Component({
  selector: 'fui-teaching-popover',
  imports: [FuiPopover, FuiPopoverSurface, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './teaching-popover.css',
  templateUrl: './teaching-popover.html',
  providers: [
    {
      provide: FUI_TEACHING_POPOVER_CONTEXT,
      useFactory: (): FuiTeachingPopoverContext => {
        const popover = inject(FuiTeachingPopover);
        return {
          open: popover.open,
          appearance: popover.appearance,
          close: () => popover.close(),
          toggle: () => popover.toggle(),
          registerTrigger: (el) => popover.registerTrigger(el),
          unregisterTrigger: (el) => popover.unregisterTrigger(el),
        };
      },
    },
  ],
  host: {
    class: 'fui-teaching-popover',
  },
})
export class FuiTeachingPopover {
  private readonly triggerElement = signal<HTMLElement | undefined>(undefined);
  private wasOpen = false;

  /** @internal */
  protected readonly surface = contentChild(FuiTeachingPopoverSurface);

  /** Whether the teaching popover is open (two-way bindable). */
  readonly open = model(false);

  /** Color variant (`'normal' | 'brand'`). Defaults to `'normal'`. */
  readonly appearance = input<FuiTeachingPopoverAppearance>('normal');

  /** Preferred position relative to the trigger or `positioningTarget`. Defaults to `'above'`. */
  readonly positioning = input<FuiPositioning>('above');

  /** Optional explicit anchor element overriding the trigger. */
  readonly target = input<HTMLElement | ElementRef<HTMLElement> | undefined>(undefined);

  /** Renders a directional arrow pointing toward the anchor. Defaults to `true`. */
  readonly withArrow = input(true, { transform: booleanAttribute });

  /** Traps keyboard focus inside the popover surface while open. */
  readonly trapFocus = input(false, { transform: booleanAttribute });

  /** Renders the popover inline when the Popover API is supported. */
  readonly inline = input(false, { transform: booleanAttribute });

  /** Closes the popover when the page scrolls. */
  readonly closeOnScroll = input(false, { transform: booleanAttribute });

  /** @internal */
  protected readonly resolvedTarget = computed<HTMLElement | ElementRef<HTMLElement> | undefined>(
    () => this.target() ?? this.triggerElement(),
  );

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (this.wasOpen && !isOpen) {
        this.triggerElement()?.focus?.();
      }
      this.wasOpen = isOpen;
    });
  }

  /** @internal */
  close(): void {
    this.open.set(false);
  }

  /** @internal */
  toggle(): void {
    this.open.update((v) => !v);
  }

  /** @internal */
  registerTrigger(element: HTMLElement): void {
    this.triggerElement.set(element);
  }

  /** @internal */
  unregisterTrigger(element: HTMLElement): void {
    if (this.triggerElement() === element) {
      this.triggerElement.set(undefined);
    }
  }
}
