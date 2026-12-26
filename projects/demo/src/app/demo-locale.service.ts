import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type DemoLocale = 'en' | 'ja';

export interface DemoLocaleOption {
  readonly key: DemoLocale;
  readonly label: string;
}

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

  select(locale: DemoLocale): void {
    this._locale.set(locale);
    if (this.document?.documentElement) {
      this.document.documentElement.lang = locale;
    }
  }
}
