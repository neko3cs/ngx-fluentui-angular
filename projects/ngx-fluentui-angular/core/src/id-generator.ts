import { APP_ID, Injectable, inject } from '@angular/core';

/**
 * Per-application deterministic ID generator shared by library components.
 * Scoped to the root injector so SSR requests and client hydration produce matching IDs, and
 * prefixed with non-default `APP_ID` values to avoid collisions across multi-app pages.
 * @internal
 */
@Injectable({ providedIn: 'root' })
export class FuiIdGenerator {
  private readonly appId = inject(APP_ID, { optional: true });
  private readonly counters = new Map<string, number>();

  /** Returns the next ID for `kind`, e.g. `fui-radio-group-1`. */
  next(kind: string): string {
    const index = (this.counters.get(kind) ?? 0) + 1;
    this.counters.set(kind, index);
    const prefix = this.appId && this.appId !== 'ng' ? `${this.appId}-fui` : 'fui';
    return `${prefix}-${kind}-${index}`;
  }
}
