import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';

describe('LanguageService', () => {
  let translate: { setTranslation: ReturnType<typeof vi.fn>; setDefaultLang: ReturnType<typeof vi.fn>; use: ReturnType<typeof vi.fn> };

  function create(): LanguageService {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslateService, useValue: translate }],
    });
    return TestBed.inject(LanguageService);
  }

  beforeEach(() => {
    localStorage.clear();
    translate = { setTranslation: vi.fn(), setDefaultLang: vi.fn(), use: vi.fn() };
  });

  it('registers both translations and defaults to English', () => {
    const service = create();
    expect(translate.setTranslation).toHaveBeenCalledWith('en', expect.any(Object));
    expect(translate.setTranslation).toHaveBeenCalledWith('de', expect.any(Object));
    expect(translate.setDefaultLang).toHaveBeenCalledWith('en');
    expect(translate.use).toHaveBeenCalledWith('en');
    expect(service.activeLanguage).toBe('en');
  });

  it('restores the saved language on start (review finding 4)', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
    const service = create();
    expect(service.activeLanguage).toBe('de');
    expect(translate.use).toHaveBeenLastCalledWith('de');
  });

  it('ignores an invalid saved value', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');
    expect(create().activeLanguage).toBe('en');
  });

  it('setLanguage switches, saves and emits (findings 4, 7)', () => {
    const service = create();
    const seen: string[] = [];
    service.activeLanguage$.subscribe((l) => seen.push(l));
    service.setLanguage('de');
    expect(translate.use).toHaveBeenLastCalledWith('de');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('de');
    expect(seen).toEqual(['en', 'de']);
  });

  it('setLanguage ignores unsupported languages', () => {
    const service = create();
    service.setLanguage('fr');
    expect(service.activeLanguage).toBe('en');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
  });
});
