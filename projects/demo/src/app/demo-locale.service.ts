import { DOCUMENT } from '@angular/common';
import { Injectable, afterNextRender, computed, inject, signal } from '@angular/core';

export type DemoLocale = 'en' | 'ja';

export interface DemoLocaleOption {
  readonly key: DemoLocale;
  readonly label: string;
}

const STORAGE_KEY = 'ngx-fluentui-demo-locale';

@Injectable({ providedIn: 'root' })
export class DemoLocaleService {
  private readonly document = inject(DOCUMENT);

  readonly locales: readonly DemoLocaleOption[] = [
    { key: 'en', label: 'EN' },
    { key: 'ja', label: '日本語' },
  ];

  private readonly _locale = signal<DemoLocale>('en');

  readonly locale = this._locale.asReadonly();
  readonly isJa = computed(() => this._locale() === 'ja');

  constructor() {
    afterNextRender(() => {
      const saved = this.readStoredLocale();
      if (saved) {
        this.applyLocale(saved);
      }
    });
  }

  t(en: string, ja: string): string {
    return this._locale() === 'ja' ? ja : en;
  }

  select(locale: DemoLocale): void {
    this.applyLocale(locale);
    this.writeStoredLocale(locale);
  }

  private readStoredLocale(): DemoLocale | null {
    try {
      const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
      return saved === 'en' || saved === 'ja' ? saved : null;
    } catch {
      return null;
    }
  }

  private writeStoredLocale(locale: DemoLocale): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, locale);
    } catch {
      // Storage may be unavailable in restricted/private browsing contexts.
    }
  }

  private applyLocale(locale: DemoLocale): void {
    this._locale.set(locale);
    if (this.document?.documentElement) {
      this.document.documentElement.lang = locale;
    }
  }
}
