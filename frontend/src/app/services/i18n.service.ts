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

  // preview = true → just preview, no reload (used in language picker for live preview)
  // preview = false → save and reload (used on confirm)
  set(code: LangCode, preview = true) {
    this.langSubject.next(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
      localStorage.setItem(FIRST_TIME_KEY, 'true');
    } catch {}

    if (!preview) {
      // Reload so ALL components pick up the new language instantly
      setTimeout(() => window.location.reload(), 80);
    }
  }

  isLanguageSelected(): boolean {
    try { return !!localStorage.getItem(FIRST_TIME_KEY); } catch { return false; }
  }

  t(key: string): string {
    const dict = translations[this.current] || translations['en'];
    return dict[key] ?? translations['en'][key] ?? key;
  }

  get appName(): string { return this.t('app.name'); }
}