import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'ms_token';
  private userKey = 'ms_user';

  user$ = new BehaviorSubject<any>(this.getStoredUser());
  isLoggedIn$ = new BehaviorSubject<boolean>(!!this.getToken());

  constructor(private router: Router) {}

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

 getStoredUser(): any {
  try {
    const u = localStorage.getItem('ms_user');
    return u ? JSON.parse(u) : null;
  } catch {
    return null;
  }
}

  setSession(token: string, user: any) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.user$.next(user);
    this.isLoggedIn$.next(true);
  }

  updateUser(user: any) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.user$.next(user);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.user$.next(null);
    this.isLoggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  isAdmin(): boolean {
    return this.getStoredUser()?.role === 'admin';
  }
}
