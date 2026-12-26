import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FuiIdGenerator } from '@neko3cs/ngx-fluentui-angular/core';
import { type Point, type SafeZoneShape, getSafeZone } from './safe-zone-geometry';

/** Milliseconds without a movement on the trigger after which the area is removed. */
const IDLE_TIMEOUT = 2000;

/**
 * Invisible area between the pointer on the trigger of a menu and its surface. It keeps the items
 * below it from being hovered while the pointer moves diagonally towards the surface.
 * @internal
 */
@Component({
  selector: 'fui-menu-safe-zone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './safe-zone.html',
  host: { class: 'fui-menu-safe-zone', 'aria-hidden': 'true' },
})
export class FuiMenuSafeZoneArea {
  protected readonly clipPathId = inject(FuiIdGenerator).next('menu-safe-zone');
  protected readonly shape = signal<SafeZoneShape | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Position of the pointer while it is in the area. */
  private pointer: Point | null = null;

  readonly trigger = input.required<HTMLElement>();
  readonly surface = input.required<HTMLElement>();

  /** Last position of the pointer on the trigger, or `null` when it is elsewhere. */
  readonly triggerPointer = input.required<Point | null>();

  /** Changes when the surface was positioned, for which the pointer does not have to move. */
  readonly placement = input.required<number>();

  /** Milliseconds without a movement in the area after which `timedOut` emits. */
  readonly timeout = input.required<number>();

  readonly entered = output<void>();

  /** Emits the position of the pointer, or `null` when it has left the area. */
  readonly timedOut = output<Point | null>();

  constructor() {
    effect((onCleanup) => {
      const surface = this.surface();
      const clear = () => this.clear();
      surface.addEventListener('mouseenter', clear);
      onCleanup(() => surface.removeEventListener('mouseenter', clear));
    });
    effect(() => {
      const pointer = this.triggerPointer();
      this.placement();
      // The area stays where it is when the pointer leaves the trigger, possibly to cross it.
      if (pointer) {
        const [surface, trigger] = untracked(() => [this.surface(), this.trigger()]);
        this.shape.set(
          getSafeZone(pointer, surface.getBoundingClientRect(), trigger.getBoundingClientRect()),
        );
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.clear(), IDLE_TIMEOUT);
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected onMove(event: MouseEvent): void {
    this.pointer = { x: event.clientX, y: event.clientY };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const pointer = this.pointer;
      this.clear();
      this.timedOut.emit(pointer);
    }, this.timeout());
  }

  protected onLeave(): void {
    this.pointer = null;
  }

  private clear(): void {
    clearTimeout(this.timer);
    this.pointer = null;
    this.shape.set(null);
  }
}
