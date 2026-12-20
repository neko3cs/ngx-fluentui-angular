import { Directionality, type Direction } from '@angular/cdk/bidi';
import { DestroyRef, type Signal, computed, effect, inject, untracked } from '@angular/core';

/**
 * `Directionality` whose value follows an explicit `dir` signal and falls back to the parent
 * `Directionality` (or `'ltr'`). Emits `change` only when the effective value actually changes.
 *
 * Must be created in an injection context.
 */
export class FluentDirectionality extends Directionality {
  constructor(dir: Signal<Direction | undefined>, parent: Directionality | null) {
    super();

    const effective = computed<Direction>(() => dir() ?? parent?.valueSignal() ?? 'ltr');
    this.valueSignal.set(untracked(effective));

    // Factory-provided instances are not guaranteed an `ngOnDestroy` call, so tie it to the injector.
    inject(DestroyRef).onDestroy(() => this.ngOnDestroy());

    effect(() => {
      const next = effective();
      untracked(() => {
        if (this.valueSignal() !== next) {
          this.valueSignal.set(next);
          this.change.emit(next);
        }
      });
    });
  }
}
