import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import translationEN from '../../../../public/assets/i18n/en.json';
import translationDE from '../../../../public/assets/i18n/de.json';

export type Language = 'en' | 'de';

export const LANGUAGE_STORAGE_KEY = 'language';
const SUPPORTED: readonly Language[] = ['en', 'de'];

function isLanguage(value: unknown): value is Language {
  return SUPPORTED.includes(value as Language);
}

/**
 * Single owner of the UI language: loads the bundled translations once,
 * restores the saved choice and persists every change.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly languageSubject = new BehaviorSubject<Language>(this.readStoredLanguage());
  readonly activeLanguage$ = this.languageSubject.asObservable();

  constructor() {
    this.translate.setTranslation('en', translationEN);
    this.translate.setTranslation('de', translationDE);
    this.translate.setDefaultLang('en');
    this.translate.use(this.activeLanguage);
  }

  get activeLanguage(): Language {
    return this.languageSubject.value;
  }

  setLanguage(language: string): void {
    if (!isLanguage(language)) {
      return;
    }
    this.translate.use(language);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Storage can be unavailable (private mode); the choice then lasts for this visit only.
    }
    this.languageSubject.next(language);
  }

  private readStoredLanguage(): Language {
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return isLanguage(stored) ? stored : 'en';
    } catch {
      return 'en';
    }
  }
}
