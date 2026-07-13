import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LangCode, translations, LANGUAGES } from './translations';

const STORAGE_KEY = 'sms_language';
const FIRST_TIME_KEY = 'sms_lang_selected';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private langSubject = new BehaviorSubject<LangCode>(this.loadSaved());
  lang$ = this.langSubject.asObservable();
  readonly languages = LANGUAGES;

  constructor() {}

  private loadSaved(): LangCode {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LangCode;
      if (saved && translations[saved]) return saved;
    } catch {}
    return 'en';
  }

  get current(): LangCode { return this.langSubject.value; }

  set(code: LangCode) {
    this.langSubject.next(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
      localStorage.setItem(FIRST_TIME_KEY, 'true');
    } catch {}
  }

  // Returns true if user has already chosen a language before
  isLanguageSelected(): boolean {
    try { return !!localStorage.getItem(FIRST_TIME_KEY); } catch { return false; }
  }

  // Main translation method — used in all templates as {{ i18n.t('key') }}
  t(key: string): string {
    const dict = translations[this.current] || translations['en'];
    return dict[key] ?? translations['en'][key] ?? key;
  }

  // Get app name in current language
  get appName(): string { return this.t('app.name'); }
}