import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export interface LangOption { code: string; label: string; native: string; }

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages: LangOption[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  ];

  private storageKey = 'app_language';

  constructor(private translate: TranslateService) {
    this.translate.addLangs(this.languages.map(l => l.code));
    this.translate.setDefaultLang('en');
  }

  hasChosenLanguage(): boolean {
    return !!localStorage.getItem(this.storageKey);
  }

  getCurrentLanguage(): string {
    return localStorage.getItem(this.storageKey) || 'en';
  }

  setLanguage(code: string) {
    localStorage.setItem(this.storageKey, code);
    this.translate.use(code);
  }

  init() {
    this.translate.use(this.getCurrentLanguage());
  }
}