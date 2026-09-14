import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

const TOKEN_KEY = 'ms_token';
const USER_KEY  = 'ms_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<any>(this.getStoredUser());
  user$ = this.userSubject.asObservable();

  constructor(private router: Router) {}

  setSession(token: string, user: any) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {}
    this.userSubject.next(user);
  }

  getToken(): string | null {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  }

  getStoredUser(): any {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;   // no valid token → not logged in, regardless of leftover user data

    const u = localStorage.getItem(USER_KEY);
    return u ? JSON.parse(u) : null;
  } catch { return null; }
}

  updateUser(user: any) {
    try { localStorage.setItem(USER_KEY, JSON.stringify(user)); } catch {}
    this.userSubject.next(user);
  }

  isLoggedIn(): boolean { return !!this.getToken(); }

  logout() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {}
    this.userSubject.next(null);
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}