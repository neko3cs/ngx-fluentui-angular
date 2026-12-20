import { InjectionToken, type Signal, signal } from '@angular/core';
import type { PartialTheme } from '@fluentui/tokens';

/**
 * Internal token carrying the accumulated `PartialTheme` overrides of all enclosing
 * `FluentProvider` instances (outermost first, innermost wins). `undefined` when no provider
 * declares an override.
 */
export const FLUENT_ACCUMULATED_THEME_OVERRIDE = new InjectionToken<
  Signal<PartialTheme | undefined>
>('FLUENT_ACCUMULATED_THEME_OVERRIDE', {
  providedIn: 'root',
  factory: () => signal<PartialTheme | undefined>(undefined).asReadonly(),
});

/**
 * Provides the `data-fui-theme-scope` identifier effective for the current injector position,
 * or `null` when no enclosing `FluentProvider` declares a theme override.
 * Use it to propagate subtree themes to DOM that lives outside the provider (e.g. CDK overlays).
 */
export const FLUENT_THEME_SCOPE = new InjectionToken<Signal<string | null>>('FLUENT_THEME_SCOPE', {
  providedIn: 'root',
  factory: () => signal<string | null>(null).asReadonly(),
});
