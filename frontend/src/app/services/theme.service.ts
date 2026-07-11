import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ThemeMode = 'light' | 'dark';
const STORAGE_KEY = 'ms_theme_mode';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private modeSubject = new BehaviorSubject<ThemeMode>(this.loadInitial());
  mode$ = this.modeSubject.asObservable();

  constructor() { this.apply(this.modeSubject.value); }

  private loadInitial(): ThemeMode {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'light'; // light is now the default
  }

  get current(): ThemeMode { return this.modeSubject.value; }

  toggle() { this.set(this.current === 'dark' ? 'light' : 'dark'); }

  set(mode: ThemeMode) {
    this.modeSubject.next(mode);
    try { localStorage.setItem(STORAGE_KEY, mode); } catch {}
    this.apply(mode);
  }

  private apply(mode: ThemeMode) {
    const root = document.documentElement;
    if (mode === 'dark') root.classList.add('dark-theme');
    else root.classList.remove('dark-theme');
  }
}